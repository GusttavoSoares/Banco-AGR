import { state, modelos,chavesAutomaticas } from './estado.js';
import { api, atualizarDados } from './api.js';
import { $,open,close,toast,pathOf,keyOf,moeda,number,data,icon,notice,escape } from './ui.js';
import { fieldHtml,repeatRow,optionLabel,optionsHtml } from './camposForm.js';
import { monetario,parseNumero,cents,localDate } from './numeros.js';
import { singular } from './configuracao.js';
const groups={
 registros:[['Contrato e cartório',['numero_contrato','cns_cartorio']],['Dados do registro',['id','numero_registro','protocolo','data']]],
 imoveis:[['Identificação',['id','matricula','cns_cartorio','endereco']],['Características do imóvel',['tipo','condicao','habitabilidade','area_construida']],['Dados da casa',['area_terreno','qtd_pavimento','possui_quintal'],'casa'],['Dados do apartamento',['numero_unidade','andar','nome_condominio','valor_condominio','qtd_vagas'],'apartamento']],
 propostas:[['Identificação da solicitação',['id','data_abertura','agencia_codigo']],['Condições solicitadas',['id_imovel','valor_solicitado','valor_imovel_informado','prazo_desejado','situacao']],['Composição de renda',['participantes']]],
 contratos:[['Proposta e documentos',['numero','id_proposta','id_analise','id_avaliacao']],['Condições do financiamento',['valor_contratado','sistema_amortizacao','primeiro_vencimento','taxa_mora_diaria','perc_multa']],['Formalização',['situacao_formal','data_assinatura','matricula_funcionario']]],
 pagamentos:[['Dados do recebimento',['id','numero_contrato','cpf_cliente','data','valor_total','forma_pagamento','referencia_bancaria']],['Distribuição do pagamento',['alocacoes']]],
 analises:[['Proposta e responsável',['id','id_proposta','matricula_funcionario','data','prazo_validade']],['Decisão da análise',['resultado','parecer']],['Condições aprovadas',['limite_aprovado','taxa_mensal_aprovada','prazo_aprovado','perc_comprometimento'],'credito']],
 avaliacoes:[['Proposta e responsável',['id','id_proposta','matricula_funcionario','data','prazo_validade']],['Avaliação técnica',['valor_avaliado','resultado','parecer_tecnico','parecer']]],
 clientes:[['Identificação',['cpf','nome','data_nascimento','estado_civil']],['Contato',['email','telefone','endereco']],['Informações financeiras',['profissao','renda_mensal','codigo_agencia']]]
};
const plusDays=(date,n)=>new Date(Date.parse(date+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);
export async function formulario(record=null,onSaved=()=>{},resource=state.page,preset={}){
 const model=modelos[resource];if(!model||model.apenasConsulta||(model.semInserir&&!record))return;
 const needs={clientes:['agencias'],funcionarios:['agencias'],imoveis:['cartorios'],propostas:['agencias','clientes','imoveis'],analises:['propostas','funcionarios'],avaliacoes:['propostas','funcionarios'],contratos:['propostas','analises','avaliacoes','funcionarios'],pagamentos:['contratos'],registros:['contratos','cartorios']}[resource]||[];
 const missing=needs.filter(name=>!state.data[name].length);
 if(!record&&missing.length){
  open('Vamos preparar este cadastro',notice('Antes de cadastrar '+(singular[resource]||'este registro')+', complete os cadastros abaixo.')+'<div class="prerequisite-list">'+missing.map(name=>'<a class="secondary" href="/'+name+'?novo=1">'+icon('plus',17)+'Cadastrar '+modelos[name].label.toLowerCase()+icon('arrow',17)+'</a>').join('')+'</div>','Cadastros necessários para continuar');return;
 }
 if(!record&&resource==='pagamentos'&&!state.data.contratos.some(c=>c.data_assinatura&&c.situacao_formal!=='ENCERRADO')){
  open('Nenhum contrato disponível',notice('Para registrar um pagamento, o contrato precisa estar assinado e não encerrado.')+'<a class="primary context-link" href="/contratos">Abrir contratos '+icon('arrow',17)+'</a>');return;
 }
 const today=localDate(),automatico=chavesAutomaticas[resource];
 const values=record?{...record}:{data:today,data_abertura:today,prazo_validade:plusDays(today,90),estado_civil:'Solteiro',uf:'SP',condicao:'NOVO',habitabilidade:true,qtd_pavimento:1,qtd_vagas:0,sistema_amortizacao:'PRICE',situacao:'EM_ANALISE',situacao_formal:'ELABORADO',taxa_mora_diaria:0,perc_multa:0,forma_pagamento:'Boleto',...preset};

 if(!record&&resource==='propostas')values.participantes=[{papel:'TITULAR'}];
 const linkedContract=resource==='propostas'&&record?state.data.contratos.find(c=>c.id_proposta===record.id):null;
 const frozen=!!linkedContract?.data_assinatura;
 const locked=f=>!!record&&(model.keys.includes(f.name)||(model.editaveis&&!model.editaveis.includes(f.name))||(frozen&&f.name==='id_imovel')||(linkedContract&&f.name==='situacao'));
 const sections=groups[resource]||[['Dados do cadastro',model.fields.map(f=>f.name)]];
 const fields=sections.map(([title,names,tag])=>'<section class="form-section" '+(tag?'data-section="'+tag+'"':'')+'><h3>'+title+'</h3><div class="form-grid">'+names.filter(name=>name!==automatico).map(name=>{const f=model.fields.find(f=>f.name===name);return fieldHtml(f,values[name],locked(f));}).join('')+'</div></section>').join('');
 const hint=resource==='contratos'?'A análise define o prazo e a taxa. O cronograma é gerado ao salvar o contrato.':resource==='pagamentos'?'Selecione o contrato para carregar os participantes e os saldos das parcelas.':model.historico?'Este é um novo evento de histórico. Registros anteriores são preservados.':resource==='parcelas'?'Somente os encargos podem ser editados antes de existir pagamento na parcela.':frozen?'O imóvel e os participantes estão protegidos pela assinatura do contrato.':'Confira os campos obrigatórios antes de salvar.';
 open((record?'Editar ':'Novo ')+(singular[resource]||model.label.toLowerCase()),notice(hint)+'<form id="record-form" novalidate><div class="form-layout '+(['contratos','pagamentos'].includes(resource)?'with-summary':'')+'"><div class="form-main">'+fields+'</div>'+(['contratos','pagamentos'].includes(resource)?'<aside class="form-summary" id="form-summary"></aside>':'')+'</div><p class="form-error" role="alert" tabindex="-1"></p><div class="form-footer"><small><b class="required">*</b> Campos obrigatórios</small><div><button type="button" class="secondary" data-cancel>Cancelar</button><button type="submit" class="primary">'+icon('check',17)+(record?'Salvar alterações':'Salvar cadastro')+'</button></div></div></form>',model.label+' · '+(record?'Atualização do registro':'Preencha as informações abaixo'));
 const form=$('#record-form'),submit=form.querySelector('[type=submit]');form.querySelector('[data-cancel]').onclick=close;
 const el=name=>form.elements.namedItem(name);
 const setOptions=(name,rows,selected,placeholder)=>{const field=el(name);if(field?.tagName==='SELECT')field.innerHTML=optionsHtml(rows,selected,r=>optionLabel(model.fields.find(f=>f.name===name).ref,r),modelos[model.fields.find(f=>f.name===name).ref].keys[0],placeholder);};
 const read=f=>{const value=el(f.name)?.value??'';if(value.trim()==='')return null;if(['cpf','cpf_cliente'].includes(f.name))return value;if(f.type==='number')return parseNumero(value,monetario(f.name));if(f.type==='integer')return Number(value);if(f.type==='boolean')return value==='true';return value.trim();};
 let payment=null,available=[],loadingPayment=false,paymentRequest=0;
 function summaryPayment(){
  if(resource!=='pagamentos')return;
  const amount=parseNumero(el('valor_total').value,true)||0;
  let allocated=0;for(const row of form.querySelectorAll('[data-repeat=alocacoes] .repeat-row'))allocated+=cents(parseNumero(row.querySelector('[name=valor_alocado]').value,true)||0);
  form.querySelector('#form-summary').innerHTML='<span class="summary-eyebrow">RESUMO DO RECEBIMENTO</span><h3>'+moeda(amount)+'</h3><dl><div><dt>Alocado</dt><dd>'+moeda(allocated/100)+'</dd></div><div class="'+(cents(amount)!==allocated?'warning-text':'')+'"><dt>Falta distribuir</dt><dd>'+moeda((cents(amount)-allocated)/100)+'</dd></div><div><dt>Saldo do contrato</dt><dd>'+moeda(payment?.saldo_total)+'</dd></div></dl>'+(loadingPayment?'<p>Carregando saldos…</p>':!payment?'<p>Escolha um contrato e a data do pagamento.</p>':available.length?'<p>Escolha uma ou mais parcelas. O total alocado deve ser igual ao valor recebido.</p>':notice('Não há saldo em aberto para esse contrato na data escolhida.'));
 }
 async function loadPayment(){
  const request=++paymentRequest,id=el('numero_contrato').value,date=el('data').value;
  payment=null;available=[];loadingPayment=true;submit.disabled=true;summaryPayment();
  try{
   if(!id||!date)return;
   const result=await api('relatorios/extrato?contrato='+encodeURIComponent(id)+'&referencia='+date);
   if(request!==paymentRequest)return;
   if(!result)throw new Error('O contrato não foi encontrado. Atualize a tela e selecione novamente.');
   payment=result;available=(result?.parcelas||[]).filter(p=>Number(p.saldo)>0);
   const clients=state.data.clientes.filter(c=>result.participantes.some(p=>p.cpf.trim()===c.cpf.trim()));
   const current=el('cpf_cliente').value,selected=clients.some(c=>c.cpf.trim()===current.trim())?current:result.participantes.find(p=>p.papel==='TITULAR')?.cpf.trim();
   setOptions('cpf_cliente',clients,selected,'Selecione o participante');
   for(const row of form.querySelectorAll('[data-repeat=alocacoes] .repeat-row')){
    const select=row.querySelector('[name=numero_parcela]'),old=select.value;
    select.innerHTML=optionsHtml(available,old,p=>'Parcela '+p.numero+' · '+data(p.vencimento)+' · Saldo '+moeda(p.saldo),'numero','Selecione a parcela');
   }
  }catch(error){if(request===paymentRequest)form.querySelector('.form-error').textContent=error.message;}
  finally{if(request===paymentRequest){loadingPayment=false;submit.disabled=false;summaryPayment();}}
 }
 function summaryContract(){
  if(resource!=='contratos')return;
  const selectedProposal=Number(el('id_proposta').value),proposal=state.data.propostas.find(p=>p.id===selectedProposal);
  const selected=Number(el('id_analise').value),a=state.data.analises.find(a=>a.id===selected);
  const v=state.data.avaliacoes.find(v=>v.id===Number(el('id_avaliacao').value));
  const total=proposal?.participantes.reduce((s,t)=>s+Number(t.renda_comprometida),0);
  form.querySelector('#form-summary').innerHTML='<span class="summary-eyebrow">CONDIÇÕES DA ANÁLISE</span><h3>'+moeda(a?.limite_aprovado)+'</h3><small>Limite de crédito aprovado</small><dl><div><dt>Taxa mensal</dt><dd>'+number(a?.taxa_mensal_aprovada)+(a?'%':'')+'</dd></div><div><dt>Prazo</dt><dd>'+(a?a.prazo_aprovado+' meses':'—')+'</dd></div><div><dt>Renda total</dt><dd>'+moeda(total)+'</dd></div><div><dt>Avaliação selecionada</dt><dd>'+moeda(v?.valor_avaliado)+'</dd></div></dl>'+(!a||!v?notice('A proposta precisa de análise aprovada e avaliação apta, ambas vigentes.'):notice('Prazo e taxa serão utilizados para gerar o cronograma '+el('sistema_amortizacao').value+'.'));
 }
 function contractDocuments(changedProposal=false){
  if(resource!=='contratos'||record)return summaryContract();
  const id=Number(el('id_proposta').value),ref=el('data_assinatura').value||today;
  const good=(x)=>x.id_proposta===id&&x.data<=ref&&x.prazo_validade>=ref;
  const analyses=state.data.analises.filter(a=>good(a)&&a.resultado===true).sort((a,b)=>b.data.localeCompare(a.data)||b.id-a.id);
  const evaluations=state.data.avaliacoes.filter(v=>good(v)&&v.resultado==='APTO'&&v.parecer_tecnico).sort((a,b)=>b.data.localeCompare(a.data)||b.id-a.id);
  const a=analyses.some(x=>String(x.id)===el('id_analise').value)?el('id_analise').value:analyses[0]?.id;
  const v=evaluations.some(x=>String(x.id)===el('id_avaliacao').value)?el('id_avaliacao').value:evaluations[0]?.id;
  setOptions('id_analise',analyses,a,'Sem aprovação vigente para esta proposta');setOptions('id_avaliacao',evaluations,v,'Sem avaliação apta e vigente');
  const proposal=state.data.propostas.find(p=>p.id===id),analysis=analyses.find(x=>String(x.id)===String(a));
  if(changedProposal||!el('valor_contratado').value){const amount=proposal&&analysis?Math.min(proposal.valor_solicitado,analysis.limite_aprovado):null;el('valor_contratado').value=amount===null?'':Number(amount).toLocaleString('pt-BR',{minimumFractionDigits:2});}
  summaryContract();
 }
 function refreshRegistry(){
  const c=state.data.contratos.find(c=>c.numero===Number(el('numero_contrato').value));
  const p=state.data.propostas.find(p=>p.id===c?.id_proposta),i=state.data.imoveis.find(i=>i.id===p?.id_imovel);
  setOptions('cns_cartorio',state.data.cartorios.filter(c=>c.cns.trim()===i?.cns_cartorio.trim()),i?.cns_cartorio,'Selecione o contrato primeiro');
 }
 if(resource==='imoveis'){
  const refresh=()=>{for(const tag of ['casa','apartamento']){const section=form.querySelector('[data-section='+tag+']');const show=el('tipo').value===tag.toUpperCase();section.hidden=!show;for(const control of section.querySelectorAll('input,select'))control.required=show;}};
  el('tipo').addEventListener('change',refresh);refresh();
 }
 if(resource==='analises'){
  const refresh=()=>{const yes=el('resultado').value==='true';for(const name of ['limite_aprovado','taxa_mensal_aprovada','prazo_aprovado','perc_comprometimento'])el(name).required=yes;el('parecer').required=el('resultado').value!=='';form.querySelector('[data-section=credito]').hidden=!yes;};
  el('resultado').addEventListener('change',refresh);refresh();
 }
 if(resource==='contratos'){
  if(!record){
   setOptions('id_proposta',state.data.propostas.filter(p=>p.situacao==='APROVADA'&&!state.data.contratos.some(c=>c.id_proposta===p.id)),values.id_proposta,'Selecione uma proposta aprovada e sem contrato');
   const status=el('situacao_formal');status.innerHTML=optionsHtml([{key:'ELABORADO',name:'Em elaboração'},{key:'ASSINADO',name:'Assinado'}],values.situacao_formal,x=>x.name,'key');
   el('primeiro_vencimento').required=true;el('id_proposta').onchange=()=>contractDocuments(true);
  }
  const statusRefresh=()=>{const field=el('data_assinatura');field.required=el('situacao_formal').value!=='ELABORADO';if(el('situacao_formal').value==='ELABORADO')field.value='';else if(!field.value)field.value=today;contractDocuments();};
  el('situacao_formal').addEventListener('change',statusRefresh);el('data_assinatura').addEventListener('change',()=>contractDocuments());
  el('id_analise').addEventListener('change',summaryContract);el('id_avaliacao').addEventListener('change',summaryContract);el('sistema_amortizacao').addEventListener('change',summaryContract);statusRefresh();
 }
 if(frozen){const group=form.querySelector('[data-repeat=participantes]');group.querySelectorAll('input,select,button').forEach(e=>{e.disabled=true;});}
 if(resource==='registros'){
  setOptions('numero_contrato',state.data.contratos.filter(c=>c.data_assinatura&&(!state.data.registros.some(r=>r.numero_contrato===c.numero)||record?.numero_contrato===c.numero)),values.numero_contrato,'Selecione um contrato assinado e sem registro');el('numero_contrato').onchange=refreshRegistry;refreshRegistry();
 }
 if(resource==='pagamentos'){
  const eligible=state.data.contratos.filter(c=>c.data_assinatura&&c.situacao_formal!=='ENCERRADO');
  setOptions('numero_contrato',eligible,values.numero_contrato??(eligible.length===1?eligible[0].numero:null),'Selecione um contrato assinado');
  setOptions('cpf_cliente',[],null,'Selecione o contrato primeiro');
  el('numero_contrato').addEventListener('change',loadPayment);el('data').addEventListener('change',loadPayment);await loadPayment();
 }
 form.addEventListener('click',event=>{
  const add=event.target.closest('[data-add]');if(add){const group=add.closest('[data-repeat]');group.querySelector('.repeat-rows').insertAdjacentHTML('beforeend',repeatRow(group.dataset.repeat,{},group.dataset.repeat==='alocacoes'?{parcelas:available}:{}));summaryPayment();}
  const remove=event.target.closest('[data-remove]');if(remove){remove.closest('.repeat-row').remove();summaryPayment();}
  if(event.target.closest('[data-distribute]')){
   const amount=parseNumero(el('valor_total').value,true);
   if(!amount||amount<=0)return toast('Informe o valor recebido antes de distribuir.','error');
   if(!payment||loadingPayment)return toast('Selecione um contrato e aguarde os saldos.','error');
   if(cents(amount)>cents(payment.saldo_total))return toast('O pagamento ultrapassa o saldo do contrato.','error');
   let remaining=cents(amount),rows=[];
   for(const p of available){if(remaining<=0)break;const assigned=Math.min(remaining,cents(p.saldo));remaining-=assigned;rows.push({numero_parcela:p.numero,valor_alocado:assigned/100});}
   form.querySelector('[data-repeat=alocacoes] .repeat-rows').innerHTML=rows.map(row=>repeatRow('alocacoes',row,{parcelas:available})).join('');summaryPayment();
  }
 });
 form.addEventListener('input',()=>{if(resource==='pagamentos')summaryPayment();});
 form.addEventListener('beforeinput',event=>{
  if(event.target.hasAttribute('data-cpf')&&event.inputType.startsWith('insert')&&event.data!==null&&!/^[0-9]*$/.test(event.data))event.preventDefault();
 });
 form.addEventListener('paste',event=>{
  if(event.target.hasAttribute('data-cpf')&&!/^[0-9]*$/.test(event.clipboardData.getData('text'))){
   event.preventDefault();form.querySelector('.form-error').textContent='CPF aceita somente 11 dígitos, sem pontos ou traço.';
  }
 });
 form.onsubmit=async event=>{
  event.preventDefault();const errorBox=form.querySelector('.form-error');errorBox.textContent='';
  if(!form.reportValidity())return;
  submit.disabled=true;
  try{
   const body={};
   for(const f of model.fields){
    if(f.name===automatico){if(record)body[f.name]=record[f.name];continue;}
    if(['participantes','alocacoes'].includes(f.type)){
     if(frozen&&f.type==='participantes'){body[f.name]=record.participantes;continue;}
     body[f.name]=[...form.querySelectorAll('[data-repeat='+f.name+'] .repeat-row')].map(row=>Object.fromEntries([...row.querySelectorAll('input,select')].map(control=>[control.name,control.name==='cpf_cliente'?control.value:['numero_parcela'].includes(control.name)?Number(control.value):['renda_comprometida','valor_alocado'].includes(control.name)?parseNumero(control.value,true):control.value])));
    }else{body[f.name]=read(f);if(typeof body[f.name]==='number'&&!Number.isFinite(body[f.name]))throw new Error(f.label+': informe um número válido, por exemplo 1.500,00.');}
   }
   for(const name of ['cpf','cpf_cliente'])if(body[name]&&!/^\d{11}$/.test(body[name]))throw new Error('Informe um CPF com 11 dígitos.');
   if(resource==='propostas'){
    if(body.participantes.filter(p=>p.papel==='TITULAR').length!==1)throw new Error('A proposta precisa de exatamente um titular.');
    if(body.participantes.some(p=>!Number.isFinite(p.renda_comprometida)||p.renda_comprometida<0))throw new Error('Informe uma renda válida, maior ou igual a zero, para cada participante.');
    if(new Set(body.participantes.map(p=>p.cpf_cliente)).size!==body.participantes.length)throw new Error('O mesmo cliente não pode aparecer duas vezes na proposta.');
   }
   if(resource==='contratos'&&!record){const a=state.data.analises.find(a=>a.id===body.id_analise);if(a&&body.valor_contratado>a.limite_aprovado)throw new Error('O valor contratado supera o limite aprovado de '+moeda(a.limite_aprovado)+'.');}
   if(resource==='pagamentos'){
    if(!payment||loadingPayment)throw new Error('Carregue os saldos do contrato antes de salvar.');
    if(!body.alocacoes.length)throw new Error('Inclua pelo menos uma alocação.');
    if(new Set(body.alocacoes.map(a=>a.numero_parcela)).size!==body.alocacoes.length)throw new Error('Cada parcela deve aparecer uma única vez nas alocações.');
    if(body.alocacoes.some(a=>!Number.isFinite(a.valor_alocado)||a.valor_alocado<=0))throw new Error('Os valores alocados precisam ser positivos.');
    if(body.alocacoes.reduce((n,a)=>n+cents(a.valor_alocado),0)!==cents(body.valor_total))throw new Error('A soma das alocações deve ser exatamente igual ao valor do pagamento.');
    for(const allocation of body.alocacoes){const parcel=available.find(p=>p.numero===allocation.numero_parcela);if(!parcel||cents(allocation.valor_alocado)>cents(parcel.saldo))throw new Error('A alocação da parcela '+allocation.numero_parcela+' supera o saldo disponível.');}
   }
   await api(record?pathOf(resource,keyOf(resource,record)):resource,record?'PUT':'POST',body);
   if(form.isConnected)close();
   try{await atualizarDados();onSaved();toast('Registro salvo com sucesso.');}catch{toast('Registro salvo. Clique em Atualizar para recarregar a tela.','error');}
  }catch(error){errorBox.textContent=error.message;errorBox.focus();}finally{submit.disabled=false;}
 };
}
