import { state, reports } from './estado.js';
import { api } from './api.js';
import { $, escape, table } from './ui.js';
import { fieldHtml } from './camposForm.js';
export function renderRelatorio(name){
 $('#title').textContent=reports[name];$('#subtitle').textContent='Consultas calculadas no PostgreSQL com filtros e data de referência.';
 $('#filters').hidden=true;$('#new').hidden=true;$('#export').hidden=false;state.visible=[];
 const date=n=>({name:n,label:n,type:'date',required:true});
 const ref=(name,label,resource)=>({name,label,ref:resource,required:true});
 let fields=[];
 if(['credito','ranking'].includes(name))fields.push(date('inicio'),date('fim'));
 if(['atrasos','devedores','situacao','extrato'].includes(name))fields.push(date('referencia'));
 if(['historico','capacidade'].includes(name))fields.push(ref('proposta','Proposta','propostas'));
 if(name==='extrato')fields.push(ref('contrato','Contrato','contratos'));
 if(name==='ranking')fields.push({name:'limite',label:'Quantidade de clientes',type:'integer',required:true},{name:'ordem',label:'Classificar por',choices:['valor','quantidade'],required:true});
 if(name==='capacidade')fields.push({name:'sistema',label:'Amortização estimada',choices:['PRICE','SAC'],required:true});
 if(name==='carteira')fields.push({name:'tipo',label:'Tipo',choices:['CASA','APARTAMENTO']},{name:'condicao',label:'Condição',choices:['NOVO','USADO']},
 {name:'area_min',label:'Área mínima',type:'number'},{name:'area_max',label:'Área máxima',type:'number'},
 {name:'habitabilidade',label:'Habitabilidade',type:'boolean'},ref('cartorio','Cartório','cartorios'));
 if(name==='carteira')fields.at(-1).required=false;
 const today=new Date().toISOString().slice(0,10);
 const defaults={inicio:today.slice(0,4)+'-01-01',fim:today,referencia:today,limite:10,ordem:'valor',sistema:'PRICE'};
 const supplied=new URLSearchParams(location.search);
 for(const f of fields)if(supplied.has(f.name))defaults[f.name]=supplied.get(f.name);
 $('#content').innerHTML='<section class="card report"><form id="report-form"><div class="form-grid">'+fields.map(f=>fieldHtml(f,defaults[f.name])).join('')+
 '</div><button class="primary" type="submit">Consultar</button><p class="form-error"></p></form><div id="report-result"></div></section>';
 $('#report-form').onsubmit=async e=>{
  e.preventDefault();const b=e.currentTarget.querySelector('button');b.disabled=true;
  try{
   const params=new URLSearchParams(new FormData(e.currentTarget));
   const result=await api('relatorios/'+name+'?'+params);
   if(state.page!=='rel:'+name)return;
   state.visible=Array.isArray(result)?result:result?.parcelas||[];
   $('#report-result').innerHTML=reportOutput(result);
   $('#report-form .form-error').textContent='';
  }catch(error){const msg=$('#report-form .form-error');if(msg&&state.page==='rel:'+name)msg.textContent=error.message;}
  finally{b.disabled=false;}
 };
 if(supplied.has('proposta')||supplied.has('contrato'))$('#report-form').requestSubmit();
}
function reportOutput(value){
 if(value===null)return '<p class="empty">Registro não encontrado.</p>';
 if(Array.isArray(value)){
  if(!value.length)return '<p class="empty">Nenhum resultado para os filtros.</p>';
  const keys=[...new Set(value.flatMap(Object.keys))];
  return table(keys.map(k=>k.replaceAll('_',' ')),value.map(row=>'<tr>'+keys.map(k=>'<td>'+escape(typeof row[k]==='object'?JSON.stringify(row[k]):row[k]??'—')+'</td>').join('')+'</tr>'));
 }
 if(typeof value==='object')return Object.entries(value).map(([key,data])=>'<h3>'+escape(key.replaceAll('_',' '))+'</h3>'+
 (Array.isArray(data)?reportOutput(data):data&&typeof data==='object'?reportOutput([data]):escape(data??'—'))).join('');
 return escape(value);
}
