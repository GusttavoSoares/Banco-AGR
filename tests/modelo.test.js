import test from 'node:test';
import assert from 'node:assert/strict';
process.env.NODE_ENV='test';
const {criarServidor}=await import('../src/app.js');
const {validar}=await import('../src/utils/validacao.js');
const {modelos}=await import('../src/shared/campos.js');
const {argumentosPSQL}=await import('../src/config/database.js');
test('modelo atualizado usa participantes, identificadores e parcelas compostas',()=>{
 assert.deepEqual(modelos.parcelas.keys,['numero_contrato','numero']);
 assert.deepEqual(modelos.imoveis.keys,['id']);
 assert(modelos.propostas.fields.some(f=>f.type==='participantes'));
 assert(modelos.pagamentos.fields.some(f=>f.type==='alocacoes'));
 assert(modelos.analises.historico&&modelos.avaliacoes.historico);
});
test('validação de participantes rejeita campos inventados e números não finitos',()=>{
 const model={fields:[modelos.propostas.fields.find(f=>f.name==='participantes')]};
 const good={participantes:[{cpf_cliente:'39053344705',papel:'TITULAR',renda_comprometida:1000}]};
 assert.equal(validar(model,good).participantes[0].renda_comprometida,1000);
 assert.throws(()=>validar(model,{participantes:[]}));
 assert.throws(()=>validar(model,{participantes:[{...good.participantes[0],renda_comprometida:Infinity}]}));
 assert.throws(()=>validar(model,{participantes:[{...good.participantes[0],extra:1}]}));
});
test('psql recebe os valores separados, sem shell ou interpolação de identificadores',()=>{
 const value="'); DROP TABLE Cliente; --";
 const args=argumentosPSQL({nome:value},true);
 assert(args.includes('--set=nome='+value));assert(args.includes('--single-transaction'));
 assert.throws(()=>argumentosPSQL({'nome errado':1}));
 assert.throws(()=>argumentosPSQL({nome:'a\0b'}));
});
test('HTTP entrega módulos e protege histórico e relatórios',async()=>{
 const calls=[];const server=criarServidor(async(sql,values)=>{calls.push({sql,values});return [];});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port;
 try{
  assert.equal((await fetch(base+'/js/campos.js')).status,200);
  assert.equal((await fetch(base+'/banco.js')).status,404);
  const result=await fetch(base+'/api/relatorios/ranking?inicio=2026-01-01&fim=2026-12-31&limite=5&ordem=quantidade');
  assert.equal(result.status,200);assert.equal(calls.at(-1).values.limite,'5');
  assert.equal((await fetch(base+'/api/relatorios/ranking?limite=1001')).status,422);
  assert.equal((await fetch(base+'/api/analises/1',{method:'DELETE',headers:{'Content-Type':'application/json'},body:'{}'})).status,405);
  assert.equal((await fetch(base+'/api/parcelas',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})).status,405);
  assert.equal((await fetch(base+'/api/pagamentos',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://outro.example'},body:'{}'})).status,403);
 }finally{await new Promise(r=>server.close(r));}
});
