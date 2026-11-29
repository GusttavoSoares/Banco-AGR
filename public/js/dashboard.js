import { state } from './estado.js';
import { $,escape,moeda,table,badge,icon,sectionTitle,empty,data,notice } from './ui.js';
import { localDate } from './numeros.js';
export function renderDashboard(){
 const d=state.data,overview=state.overview||{},painel=overview.painel;
 const millions=value=>value===null||value===undefined?'—':'R$ '+(Number(value)/1000000).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:6})+' mi';
 const cards=[['wallet','Produção do dia',millions(painel?.producao_dia),'Contratos assinados hoje','/relatorios/credito?inicio='+painel?.data_referencia+'&fim='+painel?.data_referencia],['file','Propostas aprovadas',millions(painel?.propostas_aprovadas),'Valor solicitado das aprovadas na carteira','/propostas?busca=Aprovada'],['chart','Maior valor financiado do dia',painel?moeda(painel.maior_financiamento_dia):'—','Maior contrato assinado hoje','/contratos'],['bank','Produção acumulada do mês',millions(painel?.producao_mes),'Do início do mês até hoje','/relatorios/credito?inicio='+painel?.data_referencia?.slice(0,7)+'-01&fim='+painel?.data_referencia]];
 const recentes=[...d.propostas].sort((a,b)=>b.data_abertura.localeCompare(a.data_abertura)||b.id-a.id).slice(0,6);
 const rows=recentes.map(p=>{
  const titular=p.participantes.find(t=>t.papel==='TITULAR'),cliente=d.clientes.find(c=>c.cpf.trim()===titular?.cpf_cliente.trim());
  const property=d.imoveis.find(i=>i.id===p.id_imovel);
  return '<tr><td><span class="record-id">#'+p.id+'</span></td><td><b>'+escape(cliente?.nome||'Sem titular')+'</b><small class="cell-note">'+escape(property?.endereco||'')+'</small></td><td class="amount">'+moeda(p.valor_solicitado)+'</td><td>'+badge(p.situacao)+'</td><td><a class="text-link" href="/propostas?busca='+p.id+'">Ver proposta '+icon('arrow',15)+'</a></td></tr>';
 });
 const pend=overview.pendencias;
 const count=test=>pend?pend.filter(test).length:'—';
 $('#content').innerHTML='<section class="daily-heading"><div><span class="eyebrow">INDICADORES DE PRODUÇÃO</span><h2>O resultado da sua operação, em um olhar.</h2></div><span class="reference-date">'+data(painel?.data_referencia||localDate())+'</span></section>'+
 (overview.painelErro?notice(overview.painelErro,'error'):'')+
 '<div class="stats production-stats">'+cards.map(([glyph,label,value,note,href])=>'<a class="stat" href="'+href+'"><div class="stat-top"><span>'+label+'</span><span class="stat-icon">'+icon(glyph)+'</span></div><strong>'+value+'</strong><p>'+escape(note)+' '+icon('arrow',13)+'</p></a>').join('')+'</div>'+
 '<div class="dashboard-grid"><section class="card">'+sectionTitle('Propostas recentes','As solicitações mais recentes da sua carteira.','<a class="text-link" href="/propostas">Ver todas '+icon('arrow',16)+'</a>')+table(['Proposta','Titular / imóvel','Solicitado','Situação',''],rows)+'</section>'+
 '<section class="card attention-card">'+sectionTitle('Precisa de atenção','O próximo passo de cada processo.')+'<div class="attention-list">'+[['chart','Sem análise conclusiva',count(p=>p.sem_analise_conclusiva)],['layers','Sem avaliação',count(p=>p.sem_avaliacao)],['building','Aguardando registro',count(p=>p.aguardando_registro)]].map(([glyph,label,count])=>'<a href="/relatorios/tramitacao"><span class="attention-icon">'+icon(glyph)+'</span><span>'+label+'</span><strong>'+count+'</strong>'+icon('arrow',15)+'</a>').join('')+'</div><div class="attention-note">'+icon('info',17)+'<p>Os saldos e atrasos consideram a data de referência escolhida nos relatórios.</p></div></section></div>'+
 '<section class="quick-links"><a href="/clientes?novo=1">'+icon('users')+'Cadastrar cliente '+icon('arrow',17)+'</a><a href="/imoveis?novo=1">'+icon('home')+'Cadastrar imóvel '+icon('arrow',17)+'</a><a href="/relatorios">'+icon('chart')+'Explorar relatórios '+icon('arrow',17)+'</a></section>';
}
