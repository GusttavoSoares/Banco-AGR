import { campoClienteComAtraso, criarListaClientes, normalizarBusca as normalizar, rotuloCliente } from './clientesAutocomplete.js';
import { state } from './estado.js';
import { api } from './api.js';
import { $,escape,table,moeda,number,data,badge,icon,sectionTitle,empty,notice } from './ui.js';
import { fieldHtml } from './camposForm.js';
import { reportInfo } from './configuracao.js';
import { localDate,parseNumero,cpf } from './numeros.js';
export function renderHub(){
 $('#content').innerHTML='<div class="report-intro"><span class="report-intro-icon">'+icon('chart',28)+'</span><div><h2>Informação para cada etapa</h2><p>Consulte a carteira, acompanhe pendências ou analise a situação financeira dos contratos.</p></div></div><div class="report-grid">'+Object.entries(reportInfo).map(([id,[title,description,glyph]])=>'<a href="/relatorios/'+id+'" class="report-link"><span class="report-icon">'+icon(glyph,24)+'</span><h2>'+title+'</h2><p>'+description+'</p><span class="report-open">Abrir relatório '+icon('arrow',17)+'</span></a>').join('')+'</div>';
}
const dateField=(name,label)=>({name,label,type:'date',required:true});
const reference=(name,label,ref)=>({name,label,ref,required:true});
export function renderRelatorio(name){
 const fields=[];
 if(['credito','ranking'].includes(name))fields.push(dateField('inicio','Data inicial'),dateField('fim','Data final'));
 if(['atrasos','situacao','extrato'].includes(name))fields.push(dateField('referencia','Data de referência'));
 if(name==='devedores')fields.push({name:'cliente',label:'Cliente',ref:'clientes',required:false});
 if(['historico','capacidade'].includes(name))fields.push(reference('proposta','Proposta','propostas'));
 if(name==='extrato')fields.push(reference('contrato','Contrato','contratos'));
 if(name==='ranking')fields.push({name:'limite',label:'Número de clientes',type:'integer',required:true,min:1,max:1000},{name:'ordem',label:'Ordenar por',choices:['valor','quantidade'],required:true});
 if(name==='capacidade')fields.push({name:'sistema',label:'Sistema da simulação',choices:['PRICE','SAC'],required:true});
 if(name==='carteira')fields.push({name:'tipo',label:'Tipo de imóvel',choices:['CASA','APARTAMENTO']},{name:'condicao',label:'Condição',choices:['NOVO','USADO']},{name:'area_min',label:'Área mínima (m²)',type:'number'},{name:'area_max',label:'Área máxima (m²)',type:'number'},{name:'habitabilidade',label:'Habitabilidade',type:'boolean'},{name:'cartorio',label:'Cartório',ref:'cartorios'});
 const today=localDate(),defaults={inicio:today.slice(0,4)+'-01-01',fim:today,referencia:today,limite:10,ordem:'valor',sistema:'PRICE'},supplied=new URLSearchParams(location.search);
 for(const f of fields)if(supplied.has(f.name))defaults[f.name]=supplied.get(f.name);
 state.visible=[];
 $('#content').innerHTML='<a class="text-link report-back" href="/relatorios">← Todos os relatórios</a><section class="card report-filters">'+sectionTitle('Filtros da consulta',reportInfo[name][1])+'<form id="report-form"><div class="report-fields">'+fields.map(f=>name==='devedores'&&f.name==='cliente'?campoClienteComAtraso(defaults.cliente):fieldHtml(f,defaults[f.name])).join('')+'<button class="primary" type="submit">'+icon('search',17)+'Consultar</button></div><p class="form-error" role="alert"></p></form></section><div id="report-result">'+empty('Pronto para consultar',fields.some(f=>f.ref&&f.required)?'Selecione a proposta ou o contrato para carregar as informações.':'A consulta será carregada com os filtros acima.')+'</div>';
 const form=$('#report-form');
 const buscaCliente=form.elements.namedItem('cliente_busca');
 const listaClientes=buscaCliente?criarListaClientes(form):null;
 let clientesComAtraso=null;
 function atualizarClientes(rows){
  clientesComAtraso=rows.filter(c=>Number(c.parcelas_em_atraso)>0&&Number(c.valor_total)>0);
  listaClientes.atualizar(clientesComAtraso);
  buscaCliente.placeholder=clientesComAtraso.length?'Todos com atraso — digite nome ou CPF':'Nenhum cliente com parcelas em atraso';
 }
 form.onsubmit=async event=>{
  event.preventDefault();const button=form.querySelector('button[type=submit]');button.disabled=true;if(buscaCliente)buscaCliente.disabled=true;listaClientes?.sincronizarEstado();
  form.querySelector('.form-error').textContent='';
  try{
   const params=new URLSearchParams(new FormData(form));
   let primeiraLista=null;
   if(name==='devedores'){
    if(clientesComAtraso===null){
     primeiraLista=await api('relatorios/devedores');
     if(!form.isConnected)return;
     atualizarClientes(primeiraLista);
    }
    const digitado=buscaCliente.value.trim(),texto=normalizar(digitado);
    const encontrados=clientesComAtraso.filter(c=>cpf(c.cpf)===digitado||normalizar(rotuloCliente(c))===texto||normalizar(c.nome)===texto);
    if(digitado&&encontrados.length!==1)throw new Error('Escolha um cliente com atraso na lista de sugestões. Você pode buscar por nome ou CPF.');
    const escolhido=digitado?encontrados[0]:null;
    params.delete('cliente_busca');
    params.set('cliente',escolhido?cpf(escolhido.cpf):'');
    if(escolhido)buscaCliente.value=rotuloCliente(escolhido);
   }
   for(const f of fields)if(f.type==='number'&&params.get(f.name)){const n=parseNumero(params.get(f.name));if(!Number.isFinite(n))throw new Error(f.label+': informe um número válido.');params.set(f.name,String(n));}
   if(params.get('inicio')&&params.get('fim')&&params.get('inicio')>params.get('fim'))throw new Error('A data inicial não pode ser posterior à data final.');
   if(name==='ranking'&&(!Number.isInteger(Number(params.get('limite')))||Number(params.get('limite'))<1||Number(params.get('limite'))>1000))throw new Error('Informe de 1 a 1000 clientes para o ranking.');
   const result=primeiraLista&&!params.get('cliente')?primeiraLista:await api('relatorios/'+name+'?'+params);
   if(!form.isConnected)return;
   if(name==='devedores'){
    if(!params.get('cliente'))atualizarClientes(result);
    else if(!result.length){
     atualizarClientes(clientesComAtraso.filter(c=>cpf(c.cpf)!==params.get('cliente')));
     buscaCliente.value='';
    }
   }
   state.visible=Array.isArray(result)?result:result?.parcelas||[];
   $('#report-result').innerHTML=reportOutput(name,result,Object.fromEntries(params));
  }catch(error){state.visible=[];form.querySelector('.form-error').textContent=error.message;$('#report-result').innerHTML=empty('Consulta não concluída','Revise os filtros e a mensagem acima para tentar novamente.');}
  finally{button.disabled=false;if(buscaCliente)buscaCliente.disabled=false;listaClientes?.sincronizarEstado();}
 };
 if(!fields.some(f=>f.ref&&f.required)||supplied.has('contrato')||supplied.has('proposta'))form.requestSubmit();
}
const metric=(label,value,description='')=>'<article class="metric"><span>'+escape(label)+'</span><strong>'+value+'</strong>'+(description?'<small>'+escape(description)+'</small>':'')+'</article>';
const row=(...cells)=>'<tr>'+cells.map(value=>'<td>'+value+'</td>').join('')+'</tr>';
const card=(title,headers,rows,subtitle='')=>'<section class="card report-table">'+sectionTitle(title,subtitle)+table(headers,rows)+'</section>';
const linkProposal=id=>'<a class="text-link" href="/propostas?busca='+id+'">Proposta #'+id+' '+icon('arrow',13)+'</a>';
const linkContract=id=>'<a class="text-link" href="/relatorios/extrato?contrato='+id+'">Contrato #'+id+'</a>';
function reportOutput(name,value,params){
 if(value===null||(Array.isArray(value)&&!value.length))return '<section class="card">'+empty('Nenhum resultado','Não há registros correspondentes aos filtros escolhidos.')+'</section>';
 if(name==='credito'){
  const v=value[0];return '<div class="report-metrics">'+metric('Crédito concedido',moeda(v.total_credito),'Contratos assinados no período')+metric('Contratos assinados',number(v.quantidade),data(params.inicio)+' a '+data(params.fim))+'</div>';
 }
 if(name==='atrasos')return card('Parcelas em atraso',['Contrato / parcela','Vencimento','Mês','Titular','Telefone','Saldo em atraso'],value.map(v=>row(linkContract(v.contrato)+'<small class="cell-note">Parcela '+v.parcela+'</small>',data(v.vencimento),escape(v.mes?.split('-').reverse().join('/')),escape(v.nome)+'<small class="cell-note">'+escape(cpf(v.cpf))+'</small>',escape(v.telefone),'<b class="danger-text">'+moeda(v.saldo)+'</b>')),'Saldos calculados em '+data(params.referencia));
 if(name==='devedores'||name==='ranking')return card(name==='ranking'?'Maiores devedores':'Atrasos por cliente',[name==='ranking'?'Titular':'Cliente','CPF','Telefone','Parcelas em atraso','Valor em atraso'],value.map(v=>row('<b>'+escape(v.nome)+'</b>',escape(cpf(v.cpf)),escape(v.telefone),number(v.parcelas_em_atraso??v.quantidade),'<b>'+moeda(v.valor_total)+'</b>')),name==='devedores'?'Parcelas vencidas com saldo em aberto até hoje, nos contratos em que o cliente é titular.':'');
 if(name==='tramitacao')return card('Pendências da carteira',['Proposta','Situação','O que falta'],value.map(v=>row(linkProposal(v.id),badge(v.situacao),'<div class="badge-list">'+(v.sem_analise_conclusiva?badge('PENDENTE')+'<span>Análise conclusiva</span>':'')+(v.sem_avaliacao?badge('PENDENTE')+'<span>Avaliação</span>':'')+(v.aguardando_registro?badge('NAO_REGISTRADO'):'')+'</div>')));
 if(name==='historico')return '<section class="card report-timeline">'+sectionTitle('Histórico da proposta #'+params.proposta,'Eventos em ordem cronológica, com os documentos utilizados no contrato.')+'<div class="timeline">'+value.map(v=>'<article class="timeline-item"><span class="timeline-symbol">'+icon(v.tipo==='ANALISE'?'chart':'layers',17)+'</span><div><div class="timeline-heading"><strong>'+(v.tipo==='ANALISE'?'Análise':'Avaliação')+' #'+v.id+'</strong>'+badge(v.resultado==='true'?true:v.resultado==='false'?false:v.resultado)+(v.selecionado?'<span class="selected-label">Usada no contrato</span>':'')+'</div><small>'+data(v.data)+' · '+escape(v.responsavel)+' · Válida até '+data(v.prazo_validade)+'</small><p>'+escape(v.parecer||'Sem parecer conclusivo.')+'</p><b>'+moeda(v.valor)+'</b></div></article>').join('')+'</div></section>';
 if(name==='carteira')return card('Carteira de imóveis',['Imóvel','Tipo','Matrícula / cartório','Área','Condição','Habitável'],value.map(v=>row('<b>'+escape(v.endereco)+'</b><small class="cell-note">Imóvel #'+v.id+'</small>',badge(v.tipo),escape(v.matricula)+'<small class="cell-note">'+escape(v.cartorio)+'</small>',number(v.area_construida)+' m²',badge(v.condicao),v.habitabilidade?'Sim':'Não')));
 if(name==='situacao')return card('Situação dos contratos',['Contrato','Situação formal','Assinatura','Registro','Situação financeira','Saldo total'],value.map(v=>row(linkContract(v.numero),badge(v.situacao_formal),data(v.data_assinatura),badge(v.registrado?'REGISTRADO':'NAO_REGISTRADO'),badge(v.situacao_financeira),'<b>'+moeda(v.saldo_total)+'</b>')),'Data de referência: '+data(params.referencia));
 if(name==='capacidade')return capacity(value[0],params);
 if(name==='extrato')return statement(value,params);
 return empty();
}
function capacity(v,params){
 const fits=v.prestacao_estimada!==null&&v.prestacao_maxima!==null&&Number(v.prestacao_estimada)<=Number(v.prestacao_maxima);
 return '<div class="report-metrics">'+metric('Renda comprometida',moeda(v.renda_total),'Soma de todos os participantes')+metric('Prestação estimada',moeda(v.prestacao_estimada),params.sistema+' · '+(v.prazo_meses??'—')+' meses')+metric('Prestação máxima',moeda(v.prestacao_maxima),(v.comprometimento_maximo??'—')+'% da renda')+'</div>'+
  '<section class="card capacity-card">'+sectionTitle('Condições da análise mais recente','Proposta #'+v.proposta)+(v.analise?'<div class="capacity-summary">'+badge(v.resultado===null?'PENDENTE':v.resultado)+'<span>Análise #'+v.analise+'</span><span>Limite aprovado: <b>'+moeda(v.limite_aprovado)+'</b></span><span>Taxa mensal: <b>'+number(v.taxa_mensal)+'%</b></span></div>'+notice(v.resultado!==true?'A análise mais recente não está aprovada. Consulte o histórico para conferir as decisões anteriores.':fits?'A prestação estimada cabe no limite de comprometimento desta análise.':'A prestação estimada ultrapassa o limite de comprometimento de renda.',v.resultado===true&&fits?'info':'warning'):notice('Esta proposta ainda não possui análise de crédito.'))+'<p class="detail-note">A simulação utiliza o valor solicitado de '+moeda(v.valor_solicitado)+'. O contrato pode utilizar uma aprovação anterior que ainda esteja vigente.</p></section>'+
  card('Comparação dos valores do imóvel',['Avaliação','Data','Informado na proposta','Valor avaliado','Resultado','Usada no contrato'],(v.avaliacoes||[]).map(a=>row('#'+a.id,data(a.data),moeda(v.valor_imovel_informado),'<b>'+moeda(a.valor)+'</b>',badge(a.resultado),a.selecionada?'<span class="selected-label">Selecionada</span>':'—')),'Valor informado pelo cliente: '+moeda(v.valor_imovel_informado));
}
function statement(v,params){
 const c=v.contrato,paid=v.pagamentos.reduce((n,p)=>n+Number(p.valor_total),0),proposal=state.data.propostas.find(p=>p.id===c.id_proposta),property=state.data.imoveis.find(i=>i.id===proposal?.id_imovel);
 const finance=c.data_assinatura===null||c.data_assinatura>params.referencia?'EM_ELABORACAO':Number(v.saldo_total)===0?'QUITADO':v.parcelas.some(p=>p.vencimento<params.referencia&&p.saldo>0)?'INADIMPLENTE':'ATIVO';
 const allocations=v.alocacoes||[];
 return '<section class="statement-heading"><div><span class="eyebrow">EXTRATO FINANCEIRO</span><h2>Contrato #'+c.numero+'</h2><p>'+escape(property?.endereco||'Proposta #'+c.id_proposta)+'</p></div><div class="badge-list">'+badge(c.situacao_formal)+badge(finance)+'</div></section>'+
 '<div class="report-metrics">'+metric('Valor contratado',moeda(c.valor_contratado),c.sistema_amortizacao+' · '+c.qtd_parcelas+' parcelas')+metric('Recebido até a referência',moeda(paid),data(params.referencia))+metric('Saldo das parcelas',moeda(v.saldo_total),'Inclui os encargos aplicáveis na referência')+'</div>'+
 '<section class="card">'+sectionTitle('Condições e participantes','Análise #'+v.analise.id+' · Avaliação #'+v.avaliacao.id)+'<div class="contract-terms"><div><span>Crédito aprovado</span><b>'+moeda(v.analise.limite_aprovado)+'</b></div><div><span>Taxa mensal</span><b>'+number(v.analise.taxa_mensal_aprovada)+'%</b></div><div><span>Taxa anual equivalente</span><b>'+number(c.taxa_juros_anual)+'%</b></div><div><span>Valor avaliado</span><b>'+moeda(v.avaliacao.valor_avaliado)+'</b></div></div>'+table(['Participante','CPF','Papel','Renda comprometida'],v.participantes.map(p=>row(escape(p.nome),escape(cpf(p.cpf)),badge(p.papel),moeda(p.renda_comprometida))))+'</section>'+
 card('Parcelas do contrato',['Parcela','Vencimento','Valor-base','Encargos lançados','Saldo na referência','Situação'],v.parcelas.map(p=>row('<b>'+p.numero+' / '+c.qtd_parcelas+'</b>',data(p.vencimento),moeda(p.valor_base),moeda(p.encargos),'<b>'+moeda(p.saldo)+'</b>',badge(p.saldo===0?'QUITADO':p.vencimento<params.referencia?'INADIMPLENTE':'ATIVO'))))+
 card('Pagamentos recebidos',['Pagamento','Data','Participante','Forma','Referência bancária','Valor total'],v.pagamentos.map(p=>{const client=state.data.clientes.find(cl=>cl.cpf.trim()===p.cpf_cliente.trim());return row('#'+p.id,data(p.data),escape(client?.nome||cpf(p.cpf_cliente)),escape(p.forma_pagamento),escape(p.referencia_bancaria),'<b>'+moeda(p.valor_total)+'</b>');}))+
 card('Distribuição dos pagamentos',['Pagamento','Parcela','Valor alocado'],allocations.map(a=>row('#'+a.id_pagamento,'Parcela '+a.numero_parcela,moeda(a.valor_alocado))));
}
