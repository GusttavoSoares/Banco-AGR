import { state, modelos, reports } from './estado.js';
import { api, atualizarDados } from './api.js';
import { $, escape, toast, close, keyOf, icon, empty, notice } from './ui.js';
import { sections,parent,tabs,descriptions,singular } from './configuracao.js';
import { renderDashboard } from './dashboard.js';
import { renderCadastros, detalhes, excluir, exportarCSV } from './cadastros.js';
import { formulario } from './formularios.js';
import { renderRelatorio,renderHub } from './relatorios.js';
function menu(){
 const current=state.page.startsWith('rel:')?'relatorios':parent[state.page]||state.page;
 const opened=new Set([...$('#nav').querySelectorAll('details[open]')].map(e=>e.dataset.menuGroup));
 $('#nav').innerHTML=sections.map((group,index)=>{
  const links=group.items.map(([id,label,glyph])=>'<a href="'+(id==='inicio'?'/':'/'+id)+'" class="menu-link '+(current===id?'active':'')+'" '+(current===id?'aria-current="page"':'')+'>'+icon(glyph)+'<span>'+label+'</span></a>').join('');
  if(index===0)return '<div class="nav-home">'+links+'</div>';
  const active=group.items.some(([id])=>id===current),isOpen=opened.has(String(index))||active;
  return '<details class="nav-accordion" data-menu-group="'+index+'" '+(isOpen?'open':'')+'><summary>'+icon(index===1?'file':index===2?'chart':'bank',18)+'<span>'+group.label+'</span>'+icon('arrow',14)+'</summary><div class="nav-children">'+links+'</div></details>';
 }).join('');
}
function render(){
 const page=state.page,home=page==='inicio',report=page.startsWith('rel:'),hub=page==='relatorios';
 menu();
 const title=home?'Visão geral':hub?'Central de relatórios':report?reports[page.slice(4)]:modelos[page].label;
 $('#title').textContent=title;$('#breadcrumb-current').textContent=title;
 $('#eyebrow').textContent=home?'SUA CARTEIRA EM PERSPECTIVA':hub||report?'ANÁLISE & CONTROLE':'GESTÃO DE OPERAÇÕES';
 $('#subtitle').textContent=home?'Acompanhe sua carteira e saiba o que precisa de atenção.':hub?'Encontre as informações certas para cada decisão.':report?'Informações calculadas com os filtros e a data que você escolher.':descriptions[page];
 $('#filters').hidden=home||hub||report;
 $('#new').hidden=home||hub||report||!!modelos[page]?.apenasConsulta||!!modelos[page]?.semInserir;
 $('#new').innerHTML=icon('plus',18)+'Novo '+(singular[page]||'cadastro');
 $('#export').hidden=home||hub;
 $('#export').innerHTML=icon('download',17)+(page==='rel:extrato'?'Exportar parcelas':'Exportar CSV');
 const group=parent[page]||page,items=tabs[group];$('#tabs').hidden=!items;
 if(items)$('#tabs').innerHTML=items.map(([id,label])=>'<a href="/'+id+'" class="'+(page===id?'active':'')+'" '+(page===id?'aria-current="page"':'')+'>'+label+'</a>').join('');
 $('#view-switch').hidden=page!=='imoveis';
 if(home)renderDashboard();else if(hub)renderHub();else if(report)renderRelatorio(page.slice(4));else renderCadastros();
}
function failure(error){
 $('#title').textContent='Conexão indisponível';$('#subtitle').textContent='Confira a configuração para carregar suas informações.';
 $('#connection').innerHTML='<i></i>Conexão indisponível';$('#connection').classList.add('offline');
 $('#content').innerHTML='<section class="card error-card">'+empty('Não conseguimos carregar o banco',error.message,'<button class="primary" data-retry>'+icon('reload')+'Tentar novamente</button>')+'<div class="setup-help"><h3>Como conferir a configuração</h3><ol><li>Abra o terminal na pasta do projeto e execute <code>npm run diagnostico</code>.</li><li>Confira as informações da conexão no seu <code>.env</code>, incluindo o caminho do psql.</li><li>Use o banco criado pelos scripts da versão 3 ou posterior. O diagnóstico informa se faltam tabelas ou campos.</li></ol><p>Abra a aplicação pelo endereço <strong>http://localhost:3000</strong>, com o servidor Node em execução.</p></div></section>';
 $('#new').hidden=true;$('#export').hidden=true;$('#filters').hidden=true;
}
async function carregar(){
 $('#reload').disabled=true;
 try{
  const health=await api('saude');
  if(health.modelo_pronto===false&&(health.pendencias||[]).some(p=>!p.startsWith('Função ausente:')))throw new Error('A conexão funciona, mas a estrutura do banco está incompleta. '+(health.pendencias||[]).slice(0,3).join('; '));
  await atualizarDados();
  if(state.page==='inicio'){
   const result=await Promise.allSettled([api('painel'),api('relatorios/tramitacao')]);
   state.overview={painel:result[0].status==='fulfilled'?result[0].value:null,painelErro:result[0].status==='rejected'?result[0].reason.message:null,pendencias:result[1].status==='fulfilled'?result[1].value:null};
  }
  $('#connection').innerHTML='<i></i>Banco conectado';$('#connection').classList.remove('offline');render();
 }catch(error){failure(error);}finally{$('#reload').disabled=false;}
}
menu();$('#reload').innerHTML=icon('reload',17)+'Atualizar';$('#search-icon').innerHTML=icon('search',18);
$('#content').innerHTML='<div class="skeleton-grid" aria-label="Carregando informações"><div></div><div></div><div></div><div></div></div>';
document.addEventListener('click',async event=>{
 const b=event.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-retry'))return carregar();
 if(b.dataset.newResource){const preset=JSON.parse(b.dataset.preset||'{}');return formulario(null,render,b.dataset.newResource,preset).catch(e=>toast(e.message,'error'));}
 if(b.dataset.page){state.pagination=Number(b.dataset.page);renderCadastros();return;}
 if(b.dataset.view){state.view=b.dataset.view;renderCadastros();return;}
 if(!b.dataset.action)return;
 const resource=b.dataset.resource||state.page,key=JSON.parse(b.dataset.key);
 const record=state.data[resource].find(r=>JSON.stringify(keyOf(resource,r))===JSON.stringify(key));
 if(!record)return toast('Atualize a tela para carregar este registro.','error');
 if(b.dataset.action==='view')detalhes(record,resource);
 if(b.dataset.action==='edit')formulario(record,render,resource).catch(e=>toast(e.message,'error'));
 if(b.dataset.action==='delete')excluir(record,render,resource);
});
$('#search').oninput=event=>{state.search=event.target.value;state.pagination=1;renderCadastros();};
$('#new').onclick=()=>formulario(null,render).catch(e=>toast(e.message,'error'));
$('#close').onclick=close;
$('#reload').onclick=()=>carregar();$('#export').onclick=exportarCSV;
const hideMenu=()=>{document.body.classList.remove('menu-open');$('#sidebar-backdrop').hidden=true;$('#menu-toggle').setAttribute('aria-expanded','false');};
$('#menu-toggle').onclick=()=>{const open=document.body.classList.toggle('menu-open');$('#sidebar-backdrop').hidden=!open;$('#menu-toggle').setAttribute('aria-expanded',String(open));};
$('#sidebar-backdrop').onclick=hideMenu;$('#sidebar-close').onclick=hideMenu;document.addEventListener('keydown',e=>{if(e.key==='Escape')hideMenu();});
const query=new URLSearchParams(location.search);
if(query.get('busca')){state.search=query.get('busca');$('#search').value=state.search;}
await carregar();
if(query.get('novo')==='1'&&state.data&&singular[state.page])await formulario(null,render,state.page,query.get('proposta')?{id_proposta:Number(query.get('proposta'))}:{});
