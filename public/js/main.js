import { state, modelos, reports } from './estado.js';
import { atualizarDados } from './api.js';
import { $, escape, toast, close, keyOf } from './ui.js';
import { renderDashboard } from './dashboard.js';
import { renderCadastros, detalhes, excluir, exportarCSV } from './cadastros.js';
import { formulario } from './formularios.js';
import { renderRelatorio } from './relatorios.js';

function menu() {
  const link=(path,label,page)=>'<a href="'+path+'" class="menu-link '+(state.page===page?'active':'')+'">'+escape(label)+'</a>';
  $('#nav').innerHTML=link('/','Visão geral','inicio')+
    Object.entries(modelos).map(([id,m])=>link('/'+id,m.label,id)).join('')+
    Object.entries(reports).map(([id,label])=>link('/relatorios/'+id,label,'rel:'+id)).join('');
}
function render() {
  const page=state.page;
  menu();
  if(page.startsWith('rel:'))return renderRelatorio(page.slice(4));
  const home=page==='inicio';
  $('#title').textContent=home?'Tudo sob controle.':modelos[page].label;
  $('#subtitle').textContent=home?'Acompanhe os financiamentos.':'Cadastre e consulte os registros desta área.';
  $('#filters').hidden=home;
  $('#new').hidden=home||!!modelos[page]?.apenasConsulta||!!modelos[page]?.semInserir;
  $('#export').hidden=home;
  if(home)renderDashboard();else renderCadastros();
}
async function carregar(){await atualizarDados();render();}
menu();
$('#content').onclick=event=>{
  const b=event.target.closest('[data-action]');
  if(!b)return;
  const key=JSON.parse(b.dataset.key);
  const record=state.data[state.page].find(r=>JSON.stringify(keyOf(state.page,r))===JSON.stringify(key));
  if(b.dataset.action==='view')detalhes(record);
  if(b.dataset.action==='edit')formulario(record,render);
  if(b.dataset.action==='delete')excluir(record,render);
};
$('#search').oninput=event=>{state.search=event.target.value.toLowerCase();render();};
$('#new').onclick=()=>formulario(null,render);
$('#close').onclick=close;
$('#reload').onclick=()=>carregar().then(()=>toast('Dados atualizados.')).catch(e=>toast(e.message));
$('#export').onclick=exportarCSV;
carregar().catch(e=>{
  $('#content').innerHTML='<section class="card"><p class="empty">'+escape(e.message)+'</p><p class="notice">Confira seu .env, o psql e a criação das tabelas no Neon.</p></section>';
});
