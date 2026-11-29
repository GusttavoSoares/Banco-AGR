import { state, modelos } from './estado.js';
import { escape } from './ui.js';
function optionLabel(resource,row){
 const m=modelos[resource],key=m.keys.map(k=>row[k]).join(' / '),name=row.nome||row.endereco||row.nome_condominio;
 return key+(name?' · '+name:'');
}
export function fieldHtml(f,value,keyLocked=false){
 if(f.type==='participantes'||f.type==='alocacoes')return repeatHtml(f,value);
 let control;
 const required=f.required?'required':'',val=value??'';
 if(keyLocked)control='<input name="'+f.name+'" value="'+escape(val)+'" readonly '+(f.required?'required':'')+'>';
 else if(f.multiline)control='<textarea name="'+f.name+'" rows="4" '+required+'>'+escape(val)+'</textarea>';
 else if(f.ref){const ref=modelos[f.ref].keys[0];control='<select name="'+f.name+'" '+required+'><option value="">Selecione…</option>'+state.data[f.ref].map(row=>'<option value="'+escape(row[ref])+'" '+(String(row[ref]).trim()===String(val).trim()?'selected':'')+'>'+escape(optionLabel(f.ref,row))+'</option>').join('')+'</select>';}
 else if(f.type==='boolean')control='<select name="'+f.name+'" '+required+'><option value="">Selecione…</option><option value="true" '+(val===true?'selected':'')+'>Sim</option><option value="false" '+(val===false?'selected':'')+'>Não</option></select>';
 else if(f.choices)control='<select name="'+f.name+'" '+required+'><option value="">Selecione…</option>'+f.choices.map(v=>'<option value="'+escape(v)+'" '+(v===val?'selected':'')+'>'+escape(v)+'</option>').join('')+'</select>';
 else control='<input name="'+f.name+'" type="'+(f.type==='integer'||f.type==='number'?'number':f.type==='date'?'date':'text')+'" value="'+escape(val)+'" '+required+' '+(f.type==='number'?'step="any"':f.type==='integer'?'step="1" min="-2147483648" max="2147483647"':'')+' '+(f.type==='text'&&f.max?'maxlength="'+f.max+'"':'')+'>';
 return '<label><span>'+escape(f.label)+(f.required?' *':'')+'</span>'+control+'</label>';
}
function repeatHtml(field,values){
 return '<section class="repeat" data-repeat="'+field.name+'"><h3>'+escape(field.label)+'</h3><div class="repeat-rows">'+
 (values?.length?values:[{}]).map(v=>repeatRow(field.name,v)).join('')+'</div><button type="button" class="secondary" data-add>Adicionar linha</button></section>';
}
export function repeatRow(name,row){
 const fields=name==='participantes'?
 [{name:'cpf_cliente',label:'Cliente',ref:'clientes',required:true},{name:'papel',label:'Papel',choices:['TITULAR','COPROPONENTE'],required:true},{name:'renda_comprometida',label:'Renda mensal comprometida (R$)',type:'number',required:true}]:
 [{name:'numero_parcela',label:'Número da parcela',type:'integer',required:true},{name:'valor_alocado',label:'Valor alocado (R$)',type:'number',required:true}];
 return '<div class="repeat-row">'+fields.map(f=>fieldHtml(f,row[f.name])).join('')+'<button type="button" class="danger" data-remove>Remover</button></div>';
}
