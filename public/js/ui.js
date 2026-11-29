import { modelos } from './estado.js';
import { monetario,cpf } from './numeros.js';
import { icon } from './icones.js';
export { icon };
export const $=s=>document.querySelector(s);
export const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const moeda=value=>value===null||value===undefined?'—':new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(Number(value));
export const data=value=>value&&/^\d{4}-\d{2}-\d{2}$/.test(value)?value.split('-').reverse().join('/'):'—';
export const number=value=>value===null||value===undefined?'—':new Intl.NumberFormat('pt-BR',{maximumFractionDigits:6}).format(Number(value));
const names={EM_ANALISE:'Em análise',APROVADA:'Aprovada',REJEITADA:'Rejeitada',CANCELADA:'Cancelada',ELABORADO:'Em elaboração',ASSINADO:'Assinado',ENCERRADO:'Encerrado',APTO:'Apto',INAPTO:'Inapto',ATIVO:'Ativo',INADIMPLENTE:'Em atraso',QUITADO:'Quitado',EM_ELABORACAO:'Em elaboração',TITULAR:'Titular',COPROPONENTE:'Coproponente',PENDENTE:'Pendente',NOVO:'Novo',USADO:'Usado',CASA:'Casa',APARTAMENTO:'Apartamento',REGISTRADO:'Registrado',NAO_REGISTRADO:'Aguardando registro'};
export function badge(value){
 const key=value===true?'APROVADA':value===false?'REJEITADA':value??'PENDENTE';
 const tone=['APROVADA','APTO','ATIVO','ASSINADO','QUITADO','REGISTRADO'].includes(key)?'blue':['REJEITADA','INAPTO','INADIMPLENTE'].includes(key)?'red':['EM_ANALISE','PENDENTE','NAO_REGISTRADO'].includes(key)?'amber':'neutral';
 return '<span class="badge badge-'+tone+'"><i></i>'+escape(names[key]||key)+'</span>';
}
let toastTimer;
export function toast(text,tone='success'){const el=$('#toast');el.innerHTML=icon(tone==='error'?'alert':'check')+'<span>'+escape(text)+'</span>';el.dataset.tone=tone;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,5500);}
export function open(title,html,subtitle=''){ $('#modal-title').textContent=title;$('#modal-description').textContent=subtitle;$('#modal-body').innerHTML=html;if(!$('#modal').open)$('#modal').showModal(); }
export const close=()=>$('#modal').close();
export function empty(title='Nenhum registro encontrado',description='Cadastre um registro ou ajuste os filtros para continuar.',action=''){
 return '<div class="empty-state"><span class="empty-icon">'+icon('file',28)+'</span><h3>'+escape(title)+'</h3><p>'+escape(description)+'</p>'+action+'</div>';
}
export function table(headers,rows){return rows.length?'<div class="table-scroll"><table><thead><tr>'+headers.map(h=>'<th scope="col">'+escape(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table></div>':empty();}
export function keyOf(resource,row){return modelos[resource].keys.map(k=>row[k]);}
export function pathOf(resource,key){return resource+'/'+key.map(v=>encodeURIComponent(v)).join('/');}
export function display(field,value){
 if(value===null||value===undefined)return '—';
 if(['situacao','situacao_formal','resultado','condicao','papel','tipo'].includes(field.name))return badge(value);
 if(field.type==='boolean')return value?'Sim':'Não';
 if(field.type==='date')return data(value);
 if(field.name==='cpf'||field.name==='cpf_cliente')return '<span class="mono">'+escape(cpf(value))+'</span>';
 if(monetario(field.name))return moeda(value);
 if(typeof value==='object')return 'Veja os detalhes';
 return escape(value);
}
export const sectionTitle=(title,description='',action='')=>'<div class="section-title"><div><h2>'+escape(title)+'</h2>'+(description?'<p>'+escape(description)+'</p>':'')+'</div>'+action+'</div>';
export const notice=(text,tone='info')=>'<div class="notice notice-'+tone+'">'+icon(tone==='error'?'alert':'info',18)+'<span>'+escape(text)+'</span></div>';
export function downloadCSV(rows,filename,fields=Object.keys(rows[0]||{})){
 if(!rows.length)return toast('Não há registros para exportar.','error');
 const q=value=>{let s=typeof value==='object'&&value!==null?JSON.stringify(value):String(value??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';};
 const csv=[fields.map(q).join(';'),...rows.map(row=>fields.map(k=>q(row[k])).join(';'))].join('\r\n');
 const url=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=filename+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
