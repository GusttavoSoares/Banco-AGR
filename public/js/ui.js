import { modelos } from './estado.js';
export const $=s=>document.querySelector(s);
export const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const moeda=value=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(Number(value)||0);
let toastTimer;
export function toast(text){$('#toast').textContent=text;$('#toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').hidden=true,5000);}
export function open(title,html){$('#modal-title').textContent=title;$('#modal-body').innerHTML=html;if(!$('#modal').open)$('#modal').showModal();}
export const close=()=>$('#modal').close();
export function table(headers,rows){return '<div class="table-scroll"><table><thead><tr>'+headers.map(h=>'<th>'+escape(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table>'+(rows.length?'':'<p class="empty">Nenhum registro encontrado.</p>')+'</div>';}
export function keyOf(resource,row){return modelos[resource].keys.map(k=>row[k]);}
export function pathOf(resource,key){return resource+'/'+key.map(v=>encodeURIComponent(v)).join('/');}
function moneyField(name){return /^(renda_mensal|valor_|limite_aprovado)/.test(name);}
export function display(field,value){
 if(value===null||value===undefined)return '—';
 if(typeof value==='object')return escape(JSON.stringify(value));
 if(field.type==='boolean')return value?'Sim':'Não';
 if(field.type==='date')return /^\d{4}-\d{2}-\d{2}$/.test(value)?value.split('-').reverse().join('/'):escape(value);
 if(moneyField(field.name))return moeda(value);
 return escape(value);
}
