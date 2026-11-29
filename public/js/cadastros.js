import { state, modelos } from './estado.js';
import { api, atualizarDados } from './api.js';
import { $,escape,moeda,number,data,table,display,badge,open,close,toast,keyOf,pathOf,icon,sectionTitle,notice,empty,downloadCSV } from './ui.js';
import { cpf,fold } from './numeros.js';
const fieldsByResource={clientes:['nome','cpf','email','renda_mensal','codigo_agencia'],imoveis:['id','endereco','tipo','matricula','area_construida','condicao'],contratos:['numero','id_proposta','valor_contratado','qtd_parcelas','situacao_formal'],propostas:['id','id_imovel','valor_solicitado','prazo_desejado','situacao'],avaliacoes:['id','id_proposta','valor_avaliado','resultado','data'],analises:['id','id_proposta','limite_aprovado','resultado','data'],parcelas:['numero_contrato','numero','data_vencimento','valor_base','encargos'],pagamentos:['id','numero_contrato','data','valor_total','forma_pagamento'],funcionarios:['matricula','nome','cargo','codigo_agencia'],registros:['id','numero_contrato','numero_registro','data','cns_cartorio'],apartamentos:['id_imovel','nome_condominio','numero_unidade','andar','valor_condominio'],casas:['id_imovel','area_terreno','qtd_pavimento','possui_quintal'],participantes:['id_proposta','cpf_cliente','papel','renda_comprometida'],distribuicoes:['id_pagamento','numero_contrato','numero_parcela','valor_alocado']};
const extra={qtd_parcelas:'Parcelas',taxa_juros_anual:'Taxa anual equivalente (%)',tipo:'Tipo',id_proposta:'Proposta',id_imovel:'Imóvel',numero_contrato:'Contrato',matricula_funcionario:'Responsável'};
function cell(f,value){
 if(f.ref){const resource=f.ref,key=modelos[resource].keys[0];const found=state.data[resource].find(r=>String(r[key]).trim()===String(value).trim());
  if(found?.nome)return '<span>'+escape(found.nome)+'</span><small class="cell-note">'+escape(resource==='clientes'?cpf(value):'#'+value)+'</small>';
  if(found?.endereco)return '<span>'+escape(found.endereco)+'</span><small class="cell-note">Imóvel #'+escape(value)+'</small>';
 }
 if(f.name==='nome')return '<span class="person"><span class="avatar">'+escape(String(value).split(' ').slice(0,2).map(x=>x[0]).join('').toUpperCase())+'</span><b>'+escape(value)+'</b></span>';
 if(f.name==='id'||f.name==='numero')return '<span class="record-id">#'+escape(value)+'</span>';
 return display(f,value);
}
function actionButtons(resource,row){
 const m=modelos[resource],key=escape(JSON.stringify(keyOf(resource,row))),attrs=' data-resource="'+resource+'" data-key="'+key+'"';
 return '<div class="record-actions"><button class="table-button" data-action="view"'+attrs+'>'+icon('eye',16)+'Detalhes</button>'+(!m.apenasConsulta&&!m.historico?'<button class="table-button" data-action="edit"'+attrs+'>'+icon('edit',15)+'Editar</button>':'')+(!m.apenasConsulta&&!m.historico&&!m.semExcluir?'<button class="table-button destructive" data-action="delete"'+attrs+' title="Excluir">'+icon('trash',15)+'<span class="sr-only">Excluir</span></button>':'')+'</div>';
}
export function renderCadastros(){
 const resource=state.page,model=modelos[resource];
 const fields=(fieldsByResource[resource]||model.fields.slice(0,4).map(f=>f.name)).map(name=>model.fields.find(f=>f.name===name)||{name,label:extra[name]||name,type:'text'});
 const query=fold(state.search),numeric=state.search.replace(/\D/g,'');
 const rows=state.data[resource].filter(row=>{
  if(!query)return true;
  const text=fields.map(f=>{let content=cell(f,row[f.name]).replace(/<[^>]*>/g,' ');return fold(content);}).join(' ');
  return text.includes(query)||(numeric.length===11&&['cpf','cpf_cliente'].some(k=>String(row[k]||'').trim()===numeric));
 });
 state.visible=rows;$('#result-count').textContent=rows.length+' registro'+(rows.length===1?'':'s');
 for(const b of document.querySelectorAll('[data-view]')){b.classList.toggle('active',b.dataset.view===state.view);b.setAttribute('aria-pressed',String(b.dataset.view===state.view));}
 const perPage=12,total=Math.max(1,Math.ceil(rows.length/perPage));state.pagination=Math.min(state.pagination,total);
 const slice=rows.slice((state.pagination-1)*perPage,state.pagination*perPage);
 let top='';
 if(resource==='participantes')top=notice('A composição de renda é cadastrada e editada dentro da proposta. Abra uma solicitação para gerenciar seus participantes.')+'<a class="text-link context-link" href="/propostas">Ir para propostas '+icon('arrow',16)+'</a>';
 if(['casas','apartamentos'].includes(resource))top=notice('Os dados do tipo casa ou apartamento são editados no cadastro completo do imóvel.')+'<a class="text-link context-link" href="/imoveis">Gerenciar imóveis '+icon('arrow',16)+'</a>';
 if(resource==='parcelas')top=notice('O cronograma é gerado com o contrato. Você pode editar os encargos enquanto a parcela ainda não recebeu pagamentos.');
 if(resource==='distribuicoes')top=notice('As alocações são registradas junto com o pagamento, sem precisar de outro cadastro.');
 let content;
 if(!rows.length)content='<section class="card">'+empty(state.search?'Nenhum resultado para esta busca':'Ainda não há registros',state.search?'Tente um nome, um CPF ou outro dado desta tela.':'Comece pelos cadastros de apoio e registre sua primeira operação.',!model.apenasConsulta&&!model.semInserir?'<button class="primary" data-new-resource="'+resource+'">'+icon('plus',17)+'Adicionar registro</button>':'')+'</section>';
 else if(resource==='imoveis'&&state.view==='cards')content='<div class="property-grid">'+slice.map(propertyCard).join('')+'</div>';
 else content='<section class="card">'+table([...fields.map(f=>f.label),'Ações'],slice.map(row=>'<tr>'+fields.map(f=>'<td>'+cell(f,row[f.name])+'</td>').join('')+'<td>'+actionButtons(resource,row)+'</td></tr>'))+'</section>';
 const footer=rows.length?'<div class="pagination"><span>Mostrando '+((state.pagination-1)*perPage+1)+'–'+Math.min(state.pagination*perPage,rows.length)+' de '+rows.length+'</span><div><button class="secondary" data-page="'+(state.pagination-1)+'" '+(state.pagination===1?'disabled':'')+'>Anterior</button><span>'+state.pagination+' / '+total+'</span><button class="secondary" data-page="'+(state.pagination+1)+'" '+(state.pagination===total?'disabled':'')+'>Próxima</button></div></div>':'';
 $('#content').innerHTML=top+content+footer;
}
function propertyCard(i){
 const cartorio=state.data.cartorios.find(c=>c.cns.trim()===i.cns_cartorio.trim());
 return '<article class="property-card"><div class="property-cover '+(i.tipo==='CASA'?'house':'apartment')+'"><span class="property-badge">'+(i.tipo==='CASA'?'Casa':'Apartamento')+'</span><span class="property-drawing">'+icon(i.tipo==='CASA'?'home':'building',80)+'</span><span class="property-number">#'+i.id+'</span></div><div class="property-body"><div class="property-heading"><h2>'+escape(i.endereco)+'</h2>'+badge(i.condicao)+'</div><p class="property-location">'+icon('pin',14)+escape(cartorio?.municipio||'')+' · Matrícula '+i.matricula+'</p><div class="property-facts"><span><b>'+number(i.area_construida)+' m²</b>Área construída</span><span><b>'+escape(i.tipo==='CASA'?i.qtd_pavimento+' pav.':i.qtd_vagas+' vagas')+'</b>'+(i.tipo==='CASA'?'Pavimentos':'Estacionamento')+'</span><span><b>'+(i.habitabilidade?'Sim':'Não')+'</b>Habitável</span></div><div class="property-footer">'+actionButtons('imoveis',i)+'</div></div></article>';
}
function newAction(resource,label,preset={}){return '<button class="secondary" data-new-resource="'+resource+'" data-preset="'+escape(JSON.stringify(preset))+'">'+icon('plus',16)+escape(label)+'</button>';}
function detailsGrid(record,resource){
 const fields=Object.keys(record).filter(name=>!name.endsWith('_legado')&&!Array.isArray(record[name])&&record[name]!==null).map(name=>modelos[resource].fields.find(f=>f.name===name)||{name,label:extra[name]||name.replaceAll('_',' '),type:typeof record[name]==='boolean'?'boolean':'text'});
 return '<div class="details">'+fields.map(f=>'<div class="detail-field '+(f.multiline?'wide':'')+'"><span>'+escape(f.label)+'</span><div>'+cell(f,record[f.name])+'</div></div>').join('')+'</div>';
}
export function detalhes(record,resource=state.page){
 if(['casas','apartamentos'].includes(resource)){record=state.data.imoveis.find(i=>i.id===record.id_imovel);resource='imoveis';}
 let html=detailsGrid(record,resource);
 if(resource==='propostas')html+=resumoProposta(record);
 if(resource==='contratos'){
  const d=state.data,p=d.propostas.find(p=>p.id===record.id_proposta),a=d.analises.find(a=>a.id===record.id_analise),v=d.avaliacoes.find(v=>v.id===record.id_avaliacao),registro=d.registros.find(r=>r.numero_contrato===record.numero);
  html+='<div class="detail-summary"><div><span>Crédito aprovado</span><strong>'+moeda(a?.limite_aprovado)+'</strong></div><div><span>Taxa mensal</span><strong>'+number(a?.taxa_mensal_aprovada)+'%</strong></div><div><span>Prazo aprovado</span><strong>'+a?.prazo_aprovado+' meses</strong></div></div>'+
   sectionTitle('Documentos selecionados')+'<p class="detail-note">Análise #'+a?.id+' · Avaliação #'+v?.id+' · Imóvel avaliado em '+moeda(v?.valor_avaliado)+'</p>'+notice(registro?'Registro #'+registro.numero_registro+' formalizado em '+data(registro.data)+'.':'Este contrato ainda não tem registro em cartório.')+
   '<div class="context-actions"><a class="primary" href="/relatorios/extrato?contrato='+record.numero+'">'+icon('file',17)+'Abrir extrato</a>'+(record.data_assinatura&&record.situacao_formal!=='ENCERRADO'?newAction('pagamentos','Registrar pagamento',{numero_contrato:record.numero}):'')+(!registro&&record.data_assinatura?newAction('registros','Registrar em cartório',{numero_contrato:record.numero,cns_cartorio:d.imoveis.find(i=>i.id===p?.id_imovel)?.cns_cartorio}):'')+'</div>';
  if(p)html+=resumoProposta(p);
 }
 if(resource==='pagamentos')html+=sectionTitle('Alocações deste pagamento')+table(['Parcela','Valor alocado'],(record.alocacoes||[]).map(a=>'<tr><td>Parcela '+a.numero_parcela+'</td><td>'+moeda(a.valor_alocado)+'</td></tr>'))+'<a class="text-link context-link" href="/relatorios/extrato?contrato='+record.numero_contrato+'">Consultar extrato do contrato '+icon('arrow',16)+'</a>';
 open('Detalhes de '+modelos[resource].label.toLowerCase(),html,'Informações cadastrais e histórico da operação.');
}
function resumoProposta(p){
 const d=state.data,c=d.contratos.find(c=>c.id_proposta===p.id),people=p.participantes||[];
 const eventos=[...d.analises.filter(a=>a.id_proposta===p.id).map(a=>({...a,tipo:'Análise',selected:c?.id_analise===a.id})),...d.avaliacoes.filter(v=>v.id_proposta===p.id).map(v=>({...v,tipo:'Avaliação',selected:c?.id_avaliacao===v.id}))].sort((a,b)=>a.data.localeCompare(b.data)||a.id-b.id);
 return sectionTitle('Composição de renda','Proposta #'+p.id)+'<div class="detail-summary"><div><span>Renda comprometida total</span><strong>'+moeda(people.reduce((sum,x)=>sum+Number(x.renda_comprometida),0))+'</strong></div><div><span>Imóvel informado</span><strong>'+moeda(p.valor_imovel_informado)+'</strong></div></div>'+table(['Participante','CPF','Papel','Renda mensal'],people.map(t=>{const cl=d.clientes.find(cl=>cl.cpf.trim()===t.cpf_cliente.trim());return '<tr><td>'+escape(cl?.nome||t.cpf_cliente)+'</td><td>'+escape(cpf(t.cpf_cliente))+'</td><td>'+badge(t.papel)+'</td><td>'+moeda(t.renda_comprometida)+'</td></tr>';}))+
  '<div class="context-actions"><a class="secondary" href="/relatorios/capacidade?proposta='+p.id+'">'+icon('chart',16)+'Capacidade de pagamento</a>'+newAction('analises','Nova análise',{id_proposta:p.id})+newAction('avaliacoes','Nova avaliação',{id_proposta:p.id})+(!c&&p.situacao==='APROVADA'?newAction('contratos','Gerar contrato',{id_proposta:p.id}):'')+'</div>'+sectionTitle('Histórico técnico','Decisões preservadas e documentos utilizados no contrato.')+
  (eventos.length?'<div class="timeline">'+eventos.map(e=>{const f=d.funcionarios.find(f=>f.matricula===e.matricula_funcionario);return '<article class="timeline-item"><span class="timeline-symbol">'+icon(e.tipo==='Análise'?'chart':'layers',17)+'</span><div><div class="timeline-heading"><strong>'+e.tipo+' #'+e.id+'</strong>'+badge(e.tipo==='Análise'?(e.resultado===null?'PENDENTE':e.resultado):e.resultado)+(e.selected?'<span class="selected-label">Usada no contrato</span>':'')+'</div><small>'+data(e.data)+' · '+escape(f?.nome||'')+'</small><p>'+escape(e.parecer||'Sem parecer conclusivo.')+'</p><b>'+moeda(e.valor_avaliado??e.limite_aprovado)+'</b></div></article>';}).join('')+'</div>':empty('Nenhum evento técnico','Cadastre uma análise de crédito e uma avaliação para dar andamento à proposta.'));
}
export function excluir(record,onSaved=()=>{},resource=state.page){
 open('Excluir registro',notice('Esta exclusão é permanente. Cadastros vinculados a outras operações não podem ser removidos.','warning')+'<p class="delete-description">Deseja excluir <strong>'+escape(record.nome||record.endereco||'#'+keyOf(resource,record).join(' / '))+'</strong>?</p><p class="form-error" role="alert"></p><div class="form-footer"><button type="button" class="secondary" data-close-modal>Cancelar</button><button id="confirm" class="danger">'+icon('trash',17)+'Excluir registro</button></div>');
 $('#modal-body [data-close-modal]').onclick=close;
 $('#confirm').onclick=async()=>{const b=$('#confirm');b.disabled=true;try{await api(pathOf(resource,keyOf(resource,record)),'DELETE',{});await atualizarDados();close();onSaved();toast('Registro excluído.');}catch(e){$('#modal-body .form-error').textContent=e.message;}finally{b.disabled=false;}};
}
export function exportarCSV(){
 const fields=state.page.startsWith('rel:')?undefined:modelos[state.page]?.fields.filter(f=>!['participantes','alocacoes'].includes(f.type)).map(f=>f.name);
 downloadCSV(state.visible,'agr-'+state.page.replace(':','-'),fields);
}
