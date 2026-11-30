import test from 'node:test';
import assert from 'node:assert/strict';
import { criarServidor } from '../src/app.js';
import { CadastroModel } from '../src/models/cadastroModel.js';
import { consultas } from '../src/models/sql/cadastros_sql.js';
import { relatorios } from '../src/models/sql/relatorios_sql.js';

async function comServidor(executarSQL, callback) {
  const server = criarServidor(executarSQL);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    await callback('http://127.0.0.1:' + server.address().port);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
}

test('a view e todos os seus módulos públicos carregam nos novos caminhos', async () => {
  await comServidor(async () => ({}), async base => {
    const response = await fetch(base + '/');
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /text\/html/);
    assert.match(response.headers.get('content-security-policy'), /script-src 'self'/);
    assert.equal(response.headers.get('cache-control'),'no-store');
    const html = await response.text();
    const assets = [...html.matchAll(/(?:src|href)="(\/[^"]+)"/g)]
      .map(match => match[1]);
    assert(assets.includes('/js/main.js'));
    assert(assets.includes('/css/styles.css'));
    for (const path of assets) {
      assert.equal((await fetch(base + path)).status, 200, path);
    }
    const js = await (await fetch(base + '/js/estado.js')).text();
    assert.match(js, /from '\/js\/campos.js'/);
    const metadata = await fetch(base + '/js/campos.js');
    assert.equal(metadata.status, 200);
    assert.match(await metadata.text(), /export const modelos/);
    const head = await fetch(base + '/', { method: 'HEAD' });
    assert.equal(head.status, 200);
    assert.equal(await head.text(), '');
  });
});

test('arquivos internos e credenciais não são servidos como views', async () => {
  await comServidor(async () => ({}), async base => {
    for (const path of [
      '/.env',
      '/src/config/database.js',
      '/src/models/sql/cadastros_sql.js',
      '/src/controllers/cadastroController.js',
      '/database/banco.sql',
      '/package.json'
    ]) {
      assert.equal((await fetch(base + path)).status, 404, path);
    }
  });
});

test('controller cria cadastro com transação e resposta 201', async () => {
  const calls = [];
  const data = { codigo: 91, nome: "Agência ' teste", endereco: 'Rua São Carlos' };
  await comServidor(async (sql, values, options) => {
    calls.push({ sql, values, options });
    return data;
  }, async base => {
    const response = await fetch(base + '/api/agencias', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    assert.equal(response.status, 201);
    assert.deepEqual(await response.json(), data);
    assert(calls[0].sql.endsWith(consultas.agencias.inserir));assert.match(calls[0].sql,/pg_advisory_xact_lock/);assert.equal(calls[0].values.codigo,undefined);
    assert.equal(calls[0].values.nome, data.nome);
    assert.equal(calls[0].options.transaction, true);
  });
});

test('o model rejeita escrita no histórico mesmo sem passar pelo controller', async () => {
  let writes = 0;
  const model = new CadastroModel(async () => { writes++; return {}; });
  await assert.rejects(() => model.excluir('analises', ['1']), { status: 405 });
  await assert.rejects(() => model.criar('parcelas', {}), { status: 405 });
  await assert.rejects(() => model.listar('inexistente'), { status: 404 });
  assert.equal(writes, 0);
});

test('mudança de condição fixa do contrato é rejeitada antes do UPDATE', async () => {
  const current = {
    numero: 1, situacao_formal: 'ASSINADO', taxa_mora_diaria: 0.033,
    perc_multa: 2, data_assinatura: '2026-11-29', valor_contratado: 10000,
    sistema_amortizacao: 'PRICE', matricula_funcionario: 1,
    id_proposta: 1, id_analise: 1, id_avaliacao: 1,
    primeiro_vencimento: null
  };
  const calls = [];
  const model = new CadastroModel(async sql => { calls.push(sql); return current; });
  await assert.rejects(
    () => model.atualizar('contratos', ['1'], { ...current, valor_contratado: 20000 }),
    /Campo fixado na criação/
  );
  assert.deepEqual(calls, [consultas.contratos.buscar]);
});

test('cada relatório é encaminhado para seu SQL completo', async () => {
  let last;
  await comServidor(async (sql, values) => {
    last = { sql, values };
    return [{ resultado: 1 }];
  }, async base => {
    for (const name of Object.keys(relatorios)) {
      const response = await fetch(
        base + '/api/relatorios/' + name +
        '?inicio=2026-01-01&fim=2026-12-31&referencia=2026-11-29&contrato=1&proposta=1'
      );
      assert.equal(response.status, 200, name);
      assert.deepEqual(await response.json(), [{ resultado: 1 }]);
      assert.equal(last.sql, relatorios[name]);
      assert.equal(last.values.proposta, '1');
      assert.equal(last.values.contrato, '1');
    }
  });
});

test('erros de entrada e métodos inválidos têm respostas HTTP controladas', async () => {
  await comServidor(async () => [], async base => {
    assert.equal((await fetch(base + '/api/clientes/%ZZ')).status, 400);
    assert.equal((await fetch(base + '/api/saude/extra')).status, 405);
    assert.equal((await fetch(base + '/api/relatorios/inexistente')).status, 404);
    assert.equal((await fetch(base + '/api/relatorios/credito?inicio=2026-12-31&fim=2026-01-01')).status, 422);
    const badJSON = await fetch(base + '/api/agencias', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{'
    });
    assert.equal(badJSON.status, 400);
    const foreign = await fetch(base + '/api/agencias', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://outro.example' },
      body: '{}'
    });
    assert.equal(foreign.status, 403);
  });
});


test('as áreas usam páginas próprias e módulos públicos separados', async () => {
 await comServidor(async () => [], async base => {
  for(const path of ['/relatorios','/clientes','/imoveis','/propostas','/analises','/contratos','/pagamentos','/agencias','/relatorios/credito']){
   const response=await fetch(base+path);assert.equal(response.status,200,path);
   const html=await response.text();assert(!html.includes('{{conteudo}}'));
   assert.match(html,/data-pagina=/);assert.match(html,/id="content"/);
  }
  for(const name of ['main','estado','api','ui','camposForm','formularios','cadastros','dashboard','relatorios','icones','numeros','configuracao']){
   assert.equal((await fetch(base+'/js/'+name+'.js')).status,200,name);
  }
  assert.equal((await fetch(base+'/relatorios/invalido')).status,404);
  assert.equal((await fetch(base+'/views/pages/clientes.html')).status,404);
 });
});
