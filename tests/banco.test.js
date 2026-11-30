import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { executar } from '../src/config/database.js';
import { criarServidor } from '../src/app.js';
import { modelos } from '../src/shared/campos.js';
import { SALDOS_CTE } from '../src/models/sql/saldos_sql.js';
import { SAUDE } from '../src/models/sql/sistema_sql.js';

// Usa somente Node e psql. Cria e remove um schema exclusivo de teste.
// Nunca executa recriar.sql sobre as tabelas da aplicação.
test('PostgreSQL real: RF1 a RF25 e regras de integridade', {
  skip: process.env.AGR_TESTAR_BANCO !== '1', timeout: 180000
}, async t => {
  const schema = 'agr_teste_' + process.pid + '_' + Date.now();
  const pgOptions = process.env.PGOPTIONS;
  let server;
  await executar('CREATE SCHEMA ' + schema + ';');
  try {
    process.env.PGOPTIONS = (pgOptions || '') + ' -c search_path=' + schema;
    const before=await executar(SAUDE);assert.equal(before.modelo_pronto,false);assert(before.pendencias.length>0);
    await executar(await readFile(new URL('../database/banco.sql', import.meta.url), 'utf8'));
    assert.equal((await executar(SAUDE)).modelo_pronto,true);
    await executar(await readFile(new URL('../database/dados_demo.sql', import.meta.url), 'utf8'));
    const { dia } = await executar("SELECT json_build_object('dia',CURRENT_DATE);");
    const shift = n => new Date(Date.parse(dia + 'T00:00:00Z') + n * 86400000).toISOString().slice(0,10);
    server = criarServidor();
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const base = 'http://127.0.0.1:' + server.address().port;
    const call = async (path, method = 'GET', body, status = 200) => {
      const response = await fetch(base + '/api/' + path, {
        method, headers: method === 'GET' ? {} : {'Content-Type':'application/json'},
        body: body === undefined ? undefined : JSON.stringify(body)
      });
      const result = await response.json();
      assert.equal(response.status, status, path + ': ' + JSON.stringify(result));
      return result;
    };
    const report = (name, extra = {}) => call('relatorios/' + name + '?' + new URLSearchParams({
      inicio: shift(-100), fim: dia, referencia: dia, proposta: '1', contrato: '1', ...extra
    }));
    const cliente = {
      cpf:'99900011122',email:'teste@example.com',nome:"Cliente ' de teste",data_nascimento:'1995-03-10',
      profissao:'Analista',renda_mensal:10000,estado_civil:'Solteiro',telefone:'11999990003',endereco:'Rua de teste',codigo_agencia:1
    };
    const proposta = {
      id:3,data_abertura:shift(-15),valor_solicitado:1000,valor_imovel_informado:30000,prazo_desejado:2,
      situacao:'APROVADA',id_imovel:2,agencia_codigo:2,participantes:[
        {cpf_cliente:cliente.cpf,papel:'TITULAR',renda_comprometida:10000},
        {cpf_cliente:'39053344705',papel:'COPROPONENTE',renda_comprometida:10000}
      ]
    };
    const contrato = {
      numero:2,situacao_formal:'ASSINADO',data_assinatura:shift(-5),taxa_mora_diaria:0,perc_multa:0,
      valor_contratado:1000,sistema_amortizacao:'SAC',matricula_funcionario:1,id_proposta:3,id_analise:3,id_avaliacao:3,
      primeiro_vencimento:shift(-1)
    };
    await t.test('RF1 — cliente, atualização e CPF duplicado', async () => {
      await call('clientes','POST',cliente,201);
      await call('clientes','POST',cliente,409);
      cliente.profissao='Engenheira';
      assert.equal((await call('clientes/'+cliente.cpf,'PUT',cliente)).profissao,'Engenheira');
    });
    await t.test('RF2 — consulta por CPF e agência', async () => {
      const row=await call('clientes/'+cliente.cpf);assert.equal(row.nome,cliente.nome);assert.equal(row.codigo_agencia,1);
    });
    await t.test('RF3 — agência e funcionário, com CPF único', async () => {
      await call('agencias','POST',{codigo:3,nome:'Agência teste',endereco:'Rua teste'},201);
      const row={matricula:2,cpf:'99988877766',nome:'Funcionário teste',cargo:'Analista',email_institucional:'teste2@example.com',codigo_agencia:3};
      await call('funcionarios','POST',row,201);await call('funcionarios','POST',{...row,matricula:3},409);
    });
    await t.test('RF4 — proposta com agência receptora diferente da cadastral', async () => {
      assert.equal((await call('propostas','POST',proposta,201)).agencia_codigo,2);
    });
    await t.test('RF5 — composição de renda, um titular e coproponentes', async () => {
      const rows=(await call('participantes')).filter(x=>x.id_proposta===3);assert.equal(rows.length,2);
      await call('propostas','POST',{...proposta,id:99,participantes:[]},422);
      await call('propostas','POST',{...proposta,id:99,participantes:proposta.participantes.map(x=>({...x,papel:'TITULAR'}))},409);
      assert(!(await call('propostas')).some(x=>x.id===99));
    });
    await t.test('RF6 — prestação estimada e limite de comprometimento', async () => {
      const [row]=await report('capacidade');assert.equal(row.renda_total,20000);assert.equal(row.prestacao_maxima,6000);
      assert.equal(row.prestacao_estimada,888.49);
    });
    await t.test('RF7 — especialização total/disjunta e matrícula por cartório', async () => {
      await call('imoveis','POST',{id:3,matricula:200,endereco:'Casa teste',area_construida:90,condicao:'NOVO',habitabilidade:true,
        cns_cartorio:'100001',tipo:'CASA',area_terreno:120,qtd_pavimento:1,possui_quintal:false},201);
      const rows=await call('imoveis');assert.equal(rows.filter(x=>x.matricula===100).length,2);
      assert.equal((await call('imoveis/3')).tipo,'CASA');
      await assert.rejects(()=>executar("INSERT INTO Apartamento VALUES(3,1,1,'Teste',0,0);"));
      await assert.rejects(()=>executar('DELETE FROM Casa WHERE id_imovel=3;'));
    });
    await t.test('RF8 — novas avaliações preservam as anteriores', async () => {
      const row={id:3,data:shift(-10),prazo_validade:shift(100),valor_avaliado:30000,parecer_tecnico:true,
        parecer:'Imóvel em condições adequadas.',resultado:'APTO',id_proposta:3,matricula_funcionario:1};
      await call('avaliacoes','POST',row,201);await call('avaliacoes','POST',{...row,id:4,resultado:'INAPTO',parecer_tecnico:false},201);
      await call('avaliacoes/3','DELETE',{},405);
    });
    await t.test('RF9 — valor informado, valores avaliados e avaliação selecionada', async () => {
      const [row]=await report('capacidade');assert.equal(row.valor_imovel_informado,30000);assert.equal(row.avaliacao_contrato,2);
      assert(row.avaliacoes.some(x=>x.id===2&&x.valor===32000&&x.selecionada));
    });
    await t.test('RF10 — condições aprovadas e histórico de análises', async () => {
      const row={id:3,data:shift(-10),prazo_validade:shift(100),resultado:true,parecer:'Aprovado',limite_aprovado:1100,
        taxa_mensal_aprovada:0,prazo_aprovado:2,perc_comprometimento:30,id_proposta:3,matricula_funcionario:1};
      await call('analises','POST',row,201);await call('analises','POST',{...row,id:4,resultado:false,parecer:'Revisão posterior'},201);
      await call('analises/3','DELETE',{},405);await assert.rejects(()=>executar("UPDATE Analise_de_credito SET parecer='Alterado' WHERE id=3;"));
    });
    await t.test('RF11 — situação, participantes, análises e avaliações', async () => {
      const single=await call('propostas/3');assert.equal(single.participantes.length,2);
      const data=await call('dados');assert.equal(data.propostas.find(x=>x.id===3).participantes.length,2);
      assert.equal(data.analises.filter(x=>x.id_proposta===3).length,2);assert.equal(data.avaliacoes.filter(x=>x.id_proposta===3).length,2);
    });
    await t.test('RF12 — contrato único e documentos selecionados aprovados', async () => {
      await call('contratos','POST',{...contrato,numero:3,id_analise:4},422);
      await call('contratos','POST',contrato,201);
      await call('contratos','POST',{...contrato,numero:3},409);
      await call('propostas/3','PUT',{...proposta,id_imovel:1},422);
      await call('propostas/3','PUT',{...proposta,participantes:proposta.participantes.map(x=>({...x,renda_comprometida:1}))},422);
    });
    await t.test('RF13 — crédito aprovado, valor contratado, taxa e prazo', async () => {
      const row=await report('extrato',{contrato:2});assert.equal(row.analise.limite_aprovado,1100);
      assert.equal(row.contrato.valor_contratado,1000);assert.equal(row.analise.taxa_mensal_aprovada,0);assert.equal(row.contrato.qtd_parcelas,2);
    });
    await t.test('RF14 — registro único no cartório do imóvel', async () => {
      const row={id:1,numero_registro:10,protocolo:'TESTE-10',data:dia,cns_cartorio:'100002',numero_contrato:2};
      await call('registros','POST',{...row,cns_cartorio:'100001'},422);
      await call('registros','POST',row,201);await call('registros','POST',{...row,id:2},409);
    });
    await t.test('RF15 — parcelas por contrato e encargos lançados', async () => {
      const rows=await call('parcelas');assert.equal(rows.filter(x=>x.numero===1).length,2);
      const row=rows.find(x=>x.numero_contrato===2&&x.numero===1);
      await call('parcelas/2/1','PUT',{...row,encargos:10});
      await call('parcelas/2/1','PUT',{...row,valor_base:100000},422);
    });
    await t.test('RF16 — pagamento parcial, múltiplas alocações e validações', async () => {
      const row={id:2,data:dia,valor_total:100,forma_pagamento:'Boleto',cpf_cliente:'39053344705',numero_contrato:2,
        referencia_bancaria:'TESTE-2',alocacoes:[{numero_parcela:1,valor_alocado:50},{numero_parcela:2,valor_alocado:50}]};
      await call('pagamentos','POST',{...row,valor_total:101},422);
      await call('pagamentos','POST',{...row,cpf_cliente:'12345678909'},422);
      await call('pagamentos','POST',{...row,valor_total:100000,alocacoes:[{numero_parcela:1,valor_alocado:100000}]},422);
      await call('pagamentos','POST',row,201);
      const parcela=await call('parcelas/2/1');await call('parcelas/2/1','PUT',{...parcela,encargos:20},422);
      await call('pagamentos','POST',{...row,id:3},409);
    });
    await t.test('RF17 — extrato integra parcelas, pagamentos, alocações e saldo', async () => {
      const received=await call('pagamentos/2');assert.equal(received.alocacoes.length,2);
      const row=await report('extrato',{contrato:2});assert.equal(row.parcelas.length,2);assert.equal(row.pagamentos.length,1);
      assert.equal(row.alocacoes.length,2);assert.equal(row.saldo_total,910);
    });
    await t.test('RF18 — total de crédito assinado no período', async () => {
      const [row]=await report('credito');assert.equal(row.total_credito,11000);assert.equal(row.quantidade,2);
    });
    await t.test('RF19 — atrasos com mês, saldo, titular e telefone', async () => {
      const rows=await report('atrasos');assert(rows.length>=3);assert(rows.every(x=>x.saldo>0&&x.nome&&x.telefone&&/^\d{4}-\d{2}$/.test(x.mes)));
    });
    await t.test('RF20 — quantidade e valor em atraso por titular', async () => {
      const rows=await report('devedores');assert(rows.some(x=>x.cpf.trim()===cliente.cpf&&Number(x.parcelas_em_atraso)===1));
    });
    await t.test('RF21 — ranking por valor e por quantidade no período', async () => {
      for(const ordem of ['valor','quantidade']){
        const rows=await report('ranking',{ordem,limite:1});assert.equal(rows.length,1);assert.equal(rows[0].cpf.trim(),'39053344705');
      }
    });
    await t.test('RF22 — pendências técnicas e contrato aguardando registro', async () => {
      const rows=await report('tramitacao');assert(rows.some(x=>x.id===1&&x.aguardando_registro));
      assert(rows.some(x=>x.id===2&&x.sem_analise_conclusiva&&x.sem_avaliacao));
    });
    await t.test('RF23 — histórico cronológico, responsável e seleção', async () => {
      const rows=await report('historico');assert.equal(rows.length,4);assert.equal(rows.filter(x=>x.selecionado).length,2);
      assert(rows.every(x=>x.responsavel));assert.deepEqual(rows.map(x=>x.data),rows.map(x=>x.data).sort());
    });
    await t.test('RF24 — carteira com todos os filtros combinados', async () => {
      const rows=await report('carteira',{tipo:'CASA',condicao:'USADO',area_min:70,area_max:150,habitabilidade:'true',cartorio:'100001'});
      assert.deepEqual(rows.map(x=>x.id),[1]);
    });
    await t.test('RF25 — inadimplência, quitação e situação formal/registro separados', async () => {
      const before=await report('situacao',{referencia:shift(-100)});assert(before.every(c=>c.situacao_financeira==='EM_ELABORACAO'));
      let rows=await report('situacao');assert.equal(rows.find(x=>x.numero===2).situacao_financeira,'INADIMPLENTE');
      assert.equal(rows.find(x=>x.numero===1).registrado,false);assert.equal(rows.find(x=>x.numero===1).situacao_formal,'ASSINADO');
      const encerrado=Object.fromEntries(modelos.contratos.fields.map(f=>[f.name,contrato[f.name]??null]));
      encerrado.situacao_formal='ENCERRADO';await call('contratos/2','PUT',encerrado,422);
      const extrato=await report('extrato',{contrato:2});
      await call('pagamentos','POST',{id:10,data:dia,valor_total:extrato.saldo_total,forma_pagamento:'Débito Automático',
        cpf_cliente:cliente.cpf,numero_contrato:2,referencia_bancaria:'QUITACAO-TESTE',
        alocacoes:extrato.parcelas.filter(p=>p.saldo>0).map(p=>({numero_parcela:p.numero,valor_alocado:p.saldo}))},201);
      await call('contratos/2','PUT',encerrado);
      rows=await report('situacao');assert.equal(rows.find(x=>x.numero===2).situacao_financeira,'QUITADO');
    });
    await t.test('Ranking — ordens diferentes, empate, parcial, quitação posterior e período vazio', async () => {
      const entries=[
        {id:10,cpf:'00000000001',nome:'Quantidade A',valor:300,n:3,primeiro:shift(-100)},
        {id:11,cpf:'00000000002',nome:'Valor B',valor:1000,n:1,primeiro:shift(-80)},
        {id:12,cpf:'00000000003',nome:'Quantidade C',valor:300,n:3,primeiro:shift(-100)}
      ];
      for(const e of entries){
        await call('clientes','POST',{...cliente,cpf:e.cpf,nome:e.nome},201);
        const property={id:e.id,matricula:500+e.id,endereco:'Imóvel ranking '+e.id,area_construida:80,condicao:'NOVO',habitabilidade:true,cns_cartorio:'100001',tipo:'CASA',area_terreno:100,qtd_pavimento:1,possui_quintal:false};
        e.imovel=(await call('imoveis','POST',property,201)).id;
        e.proposta=(await call('propostas','POST',{...proposta,id:e.id,id_imovel:e.imovel,data_abertura:shift(-140),valor_solicitado:e.valor,prazo_desejado:e.n,participantes:[{cpf_cliente:e.cpf,papel:'TITULAR',renda_comprometida:10000}]},201)).id;
        e.analise=(await call('analises','POST',{id:e.id,data:shift(-130),prazo_validade:shift(100),resultado:true,parecer:'Aprovado',limite_aprovado:2000,taxa_mensal_aprovada:0,prazo_aprovado:e.n,perc_comprometimento:30,id_proposta:e.proposta,matricula_funcionario:1},201)).id;
        e.avaliacao=(await call('avaliacoes','POST',{id:e.id,data:shift(-130),prazo_validade:shift(100),valor_avaliado:30000,parecer_tecnico:true,parecer:'Apto',resultado:'APTO',id_proposta:e.proposta,matricula_funcionario:1},201)).id;
        e.contrato=(await call('contratos','POST',{...contrato,numero:e.id,id_proposta:e.proposta,id_analise:e.analise,id_avaliacao:e.avaliacao,valor_contratado:e.valor,data_assinatura:shift(-120),primeiro_vencimento:e.primeiro},201)).numero;
      }
      const filters={inicio:shift(-150),fim:shift(-60),limite:3};
      let result=await report('ranking',{...filters,ordem:'quantidade'});
      assert.deepEqual(result.map(r=>r.cpf),['00000000001','00000000003','00000000002']);
      assert.deepEqual(result.map(r=>Number(r.quantidade)),[2,2,1]);
      result=await report('ranking',{...filters,ordem:'valor'});
      assert.deepEqual(result.map(r=>r.cpf),['00000000002','00000000001','00000000003']);
      assert.deepEqual(result.map(r=>Number(r.valor_total)),[1000,200,200]);
      assert.equal((await report('ranking',{...filters,ordem:'valor',limite:1})).length,1);
      await call('pagamentos','POST',{id:20,data:dia,valor_total:1000,forma_pagamento:'Boleto',cpf_cliente:'00000000002',numero_contrato:entries[1].contrato,referencia_bancaria:'RANKING-QUITACAO',alocacoes:[{numero_parcela:1,valor_alocado:1000}]},201);
      await call('pagamentos','POST',{id:21,data:shift(-90),valor_total:50,forma_pagamento:'Boleto',cpf_cliente:'00000000001',numero_contrato:entries[0].contrato,referencia_bancaria:'RANKING-PARCIAL',alocacoes:[{numero_parcela:1,valor_alocado:50}]},201);
      result=await report('ranking',{...filters,ordem:'valor'});
      assert.deepEqual(result.map(r=>Number(r.valor_total)),[1000,200,150]);
      assert.deepEqual(result.map(r=>r.cpf),['00000000002','00000000003','00000000001']);
      result=await report('ranking',{...filters,ordem:'quantidade'});
      assert.deepEqual(result.map(r=>r.cpf),['00000000001','00000000003','00000000002']);
      assert.deepEqual(await report('ranking',{inicio:'1900-01-01',fim:'1900-12-31'}),[]);
      for(const tail of ['limite=0','limite=1001','limite=1.5','ordem=invalida','inicio=2026-12-31&fim=2026-01-01'])await call('relatorios/ranking?'+tail,'GET',undefined,422);
      await call('clientes','POST',{...cliente,cpf:'1234567890a'},422);
      await call('clientes','POST',{...cliente,cpf:'123.456.789-01'},422);
    });
    await t.test('IDs são gerados no backend e não colidem em requisições simultâneas',async()=>{
      const created=await Promise.all(Array.from({length:6},(_,i)=>call('agencias','POST',{nome:'Concorrente '+i,endereco:'Rua'},201)));
      assert.equal(new Set(created.map(r=>r.codigo)).size,6);
      const legacy=await call('agencias','POST',{codigo:999999,nome:'Chave enviada não escolhida',endereco:'Rua'},201);
      assert.notEqual(legacy.codigo,999999);
    });
    await t.test('Painel soma os indicadores sem funções auxiliares ou mudanças de estrutura',async()=>{
      const painel=await call('painel');const all=await call('dados');
      const hoje=painel.data_referencia,mes=hoje.slice(0,7);
      const day=all.contratos.filter(c=>c.data_assinatura===hoje);
      const month=all.contratos.filter(c=>c.data_assinatura?.startsWith(mes)&&c.data_assinatura<=hoje);
      assert.equal(Number(painel.producao_dia),day.reduce((n,c)=>n+Number(c.valor_contratado),0));
      assert.equal(Number(painel.producao_mes),month.reduce((n,c)=>n+Number(c.valor_contratado),0));
      assert.equal(Number(painel.maior_financiamento_dia),Math.max(0,...day.map(c=>Number(c.valor_contratado))));
      assert.equal(Number(painel.propostas_aprovadas),all.propostas.filter(p=>p.situacao==='APROVADA').reduce((n,p)=>n+Number(p.valor_solicitado),0));
    });
    await t.test('Novo cálculo de saldo preserva os resultados anteriores, inclusive em outras datas',async()=>{
      for(const ref of [dia,shift(-120),shift(-60),shift(30)]){
        const rows=await executar(SALDOS_CTE+" SELECT coalesce(json_agg(json_build_object('novo',s.saldo,'anterior',agr_saldo(s.numero_contrato,s.numero,:'referencia'::date))),'[]') FROM saldos_calculados s;",{referencia:ref});
        for(const row of rows)assert.equal(row.novo,row.anterior,ref);
      }
    });
    await t.test('Os sete relatórios de leitura funcionam sem agr_saldo e agr_prestacao',async()=>{
      // Funções removidas somente deste schema temporário exclusivo de teste.
      await executar('DROP FUNCTION agr_saldo(integer,integer,date);DROP FUNCTION agr_prestacao(numeric,numeric,integer,text);');
      for(const name of ['ranking','extrato','situacao','capacidade','carteira','devedores','atrasos'])await report(name);
    });
    await t.test('Relatórios também aceitam valores FLOAT já existentes, sem exigir mudar os tipos do banco',async()=>{
      // Apenas neste schema descartável: simula os tipos monetários do SQL inicial.
      await executar("ALTER TABLE Parcela ALTER COLUMN valor_base TYPE DOUBLE PRECISION,ALTER COLUMN encargos TYPE DOUBLE PRECISION;ALTER TABLE Distribui_Se_Em ALTER COLUMN valor_alocado TYPE DOUBLE PRECISION;ALTER TABLE Proposta ALTER COLUMN valor_solicitado TYPE DOUBLE PRECISION,ALTER COLUMN valor_imovel_informado TYPE DOUBLE PRECISION;");
      for(const name of ['ranking','extrato','situacao','capacidade','carteira','devedores','atrasos'])await report(name);
    });
  } finally {
    if(server)await new Promise(resolve=>server.close(resolve));
    try { await executar('DROP SCHEMA ' + schema + ' CASCADE;'); }
    finally {
      if(pgOptions===undefined)delete process.env.PGOPTIONS;else process.env.PGOPTIONS=pgOptions;
    }
  }
});
