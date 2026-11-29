import { state } from './estado.js';
import { $, escape, moeda, table } from './ui.js';
export function renderDashboard(){
 const d=state.data;
  const cards=[['Clientes',d.clientes.length],['Propostas',d.propostas.length],['Contratos',d.contratos.length],['Volume contratado',moeda(d.contratos.reduce((s,r)=>s+Number(r.valor_contratado||0),0))]];
  $('#content').innerHTML='<div class="stats">'+cards.map(([label,value])=>'<article class="stat"><p>'+label+'</p><strong>'+value+'</strong></article>').join('')+'</div><section class="card"><div class="section-title"><h2>Propostas cadastradas</h2></div>'+table(['ID','Cliente','Imóvel','Valor solicitado','Situação'],d.propostas.map(r=>{const titular=r.participantes?.find(x=>x.papel==='TITULAR');const cliente=d.clientes.find(c=>c.cpf.trim()===titular?.cpf_cliente?.trim());const imovel=d.imoveis.find(i=>i.id===r.id_imovel);return '<tr><td>'+r.id+'</td><td>'+escape(cliente?.nome||titular?.cpf_cliente||'—')+'</td><td>'+escape(imovel?.endereco||r.id_imovel||'—')+'</td><td>'+moeda(r.valor_solicitado)+'</td><td>'+escape(r.situacao||'—')+'</td></tr>';}))+'</section>';
}
