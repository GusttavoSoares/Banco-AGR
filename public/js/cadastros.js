import { state, modelos } from './estado.js';
import { api, atualizarDados } from './api.js';
import { $, escape, moeda, table, display, open, close, toast, keyOf, pathOf } from './ui.js';
export function renderCadastros(){
 const p=state.page,d=state.data;
 const model=modelos[p],rows=d[p].filter(r=>!state.search||Object.values(r).some(v=>String(v??'').toLowerCase().includes(state.search)));
 state.visible=rows;
 const preferred={clientes:['cpf','nome','email','renda_mensal'],imoveis:['matricula','endereco','area_construida','condicao'],contratos:['numero','valor_contratado','qtd_parcelas','sistema_mortizacao','situacao_formal'],propostas:['id','id_imovel','valor_solicitado','prazo_desejado','situacao'],avaliacoes:['id','id_proposta','valor_avaliado','resultado'],analises:['id','id_proposta','limite_aprovado','resultado'],parcelas:['numero','numero_contrato','data_vencimento','valor_base','encargos'],pagamentos:['id','numero_contrato','data','valor_total','forma_pagamento']}[p];
 const fields=preferred?preferred.map(name=>model.fields.find(f=>f.name===name)||{name,label:name,type:'text'}):model.fields.slice(0,5);
 $('#content').innerHTML='<section class="card">'+table([...fields.map(f=>f.label),'Ações'],rows.map(row=>'<tr>'+fields.map(f=>'<td>'+display(f,row[f.name])+'</td>').join('')+'<td><div class="record-actions"><button class="secondary" data-action="view" data-key="'+escape(JSON.stringify(keyOf(p,row)))+'">Detalhes</button><button class="secondary" data-action="edit" '+(model.apenasConsulta||model.historico?'hidden':'')+' data-key="'+escape(JSON.stringify(keyOf(p,row)))+'">Editar</button><button class="danger" data-action="delete" '+(model.apenasConsulta||model.historico||model.semExcluir?'hidden':'')+' data-key="'+escape(JSON.stringify(keyOf(p,row)))+'">Excluir</button></div></td></tr>'))+'</section>';
}
export function detalhes(record){
 const model={...modelos[state.page],fields:Object.keys(record).filter(n=>!n.endsWith('_legado')).map(n=>modelos[state.page].fields.find(f=>f.name===n)||{name:n,label:n,type:'text'})};
 let html='<div class="details">'+model.fields.map(f=>'<span>'+escape(f.label)+'<b>'+display(f,record[f.name])+'</b></span>').join('')+'</div>';
 if(state.page==='clientes'){
  const agencia=state.data.agencias.find(a=>a.codigo===record.codigo_agencia);
  html+='<p>Agência cadastral: <strong>'+escape(agencia?.nome||record.codigo_agencia)+'</strong></p>';
 }
 if(state.page==='propostas')html+=resumoProposta(record);
 if(state.page==='contratos'){
  const proposta=state.data.propostas.find(p=>p.id===record.id_proposta);
  const analise=state.data.analises.find(a=>a.id===record.id_analise);
  const avaliacao=state.data.avaliacoes.find(v=>v.id===record.id_avaliacao);
  html+='<h3>Condições selecionadas</h3><p>Crédito aprovado: '+moeda(analise?.limite_aprovado)+
   ' · Taxa mensal: '+escape(analise?.taxa_mensal_aprovada)+'% · Prazo: '+escape(analise?.prazo_aprovado)+' meses.</p>'+
   '<p>Avaliação utilizada: '+escape(avaliacao?.id)+' · Valor avaliado: '+moeda(avaliacao?.valor_avaliado)+'</p>'+
   '<p><a href="/relatorios/extrato?contrato='+encodeURIComponent(record.numero)+'">Abrir extrato deste contrato</a></p>';
  if(proposta)html+=resumoProposta(proposta);
 }
 open('Detalhes: '+model.label,html);
}

function resumoProposta(proposta){
 const d=state.data,contrato=d.contratos.find(c=>c.id_proposta===proposta.id);
 const clientes=(proposta.participantes||[]).map(t=>{
  const cliente=d.clientes.find(c=>c.cpf.trim()===t.cpf_cliente.trim());
  return '<tr><td>'+escape(cliente?.nome||t.cpf_cliente)+'</td><td>'+escape(t.cpf_cliente)+'</td><td>'+escape(t.papel)+'</td><td>'+moeda(t.renda_comprometida)+'</td></tr>';
 });
 const eventos=[...d.analises.filter(a=>a.id_proposta===proposta.id).map(a=>({...a,tipo:'Análise',selecionado:contrato?.id_analise===a.id})),
  ...d.avaliacoes.filter(v=>v.id_proposta===proposta.id).map(v=>({...v,tipo:'Avaliação',selecionado:contrato?.id_avaliacao===v.id}))]
  .sort((a,b)=>a.data.localeCompare(b.data)||a.id-b.id);
 let html='<h3>Participantes da proposta '+escape(proposta.id)+'</h3>'+table(['Cliente','CPF','Papel','Renda comprometida'],clientes);
 html+='<p>Valor do imóvel informado na proposta: <strong>'+moeda(proposta.valor_imovel_informado)+'</strong>.</p>';
 html+='<h3>Histórico de análises e avaliações</h3>'+table(['Data','Evento','Responsável','Resultado','Valor','Parecer','Usado no contrato'],eventos.map(e=>{
  const funcionario=d.funcionarios.find(f=>f.matricula===e.matricula_funcionario);
  const resultado=e.tipo==='Análise'?(e.resultado===null?'PENDENTE':e.resultado?'APROVADA':'REJEITADA'):e.resultado;
  return '<tr><td>'+escape(e.data)+'</td><td>'+escape(e.tipo+' '+e.id)+'</td><td>'+escape(funcionario?.nome||e.matricula_funcionario)+'</td><td>'+escape(resultado)+'</td><td>'+moeda(e.valor_avaliado??e.limite_aprovado)+'</td><td>'+escape(e.parecer)+'</td><td>'+(e.selecionado?'Sim':'Não')+'</td></tr>';
 }));
 return html+'<p><a href="/relatorios/capacidade?proposta='+encodeURIComponent(proposta.id)+'">Consultar capacidade de pagamento</a> · '+
  '<a href="/relatorios/historico?proposta='+encodeURIComponent(proposta.id)+'">Abrir histórico técnico</a></p>';
}
export function excluir(record,onSaved=()=>{}){
 const resource=state.page;
 open('Excluir registro','<p class="notice">Confirma a exclusão do registro '+escape(keyOf(resource,record).join(' / '))+'? O PostgreSQL manterá as restrições de relacionamento das suas tabelas.</p><p class="form-error" role="alert"></p><div class="form-footer"><button id="confirm" class="danger">Excluir</button></div>');
 $('#confirm').onclick=async()=>{const b=$('#confirm');b.disabled=true;try{await api(pathOf(resource,keyOf(resource,record)),'DELETE',{});close();await atualizarDados();onSaved();toast('Registro excluído.');}catch(error){$('#modal-body .form-error').textContent=error.message;}finally{b.disabled=false;}};
}
export function exportarCSV(){
 const rows=state.visible,fields=state.page.startsWith('rel:')?Object.keys(rows?.[0]||{}).map(name=>({name})):modelos[state.page].fields;
 if(!rows.length)return toast('Não há registros para exportar.');
 const quote=v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';};
 const csv=[fields.map(f=>quote(f.name)).join(';'),...rows.map(r=>fields.map(f=>quote(r[f.name])).join(';'))].join('\r\n');
 const url=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download=state.page+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
