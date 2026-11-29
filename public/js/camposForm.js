import { state, modelos } from './estado.js';
import { escape } from './ui.js';
import { cpf,monetario } from './numeros.js';
const choiceLabels={EM_ANALISE:'Em análise',APROVADA:'Aprovada',REJEITADA:'Rejeitada',CANCELADA:'Cancelada',ELABORADO:'Em elaboração',ASSINADO:'Assinado',ENCERRADO:'Encerrado',CASA:'Casa',APARTAMENTO:'Apartamento',APTO:'Apto',INAPTO:'Inapto',TITULAR:'Titular',COPROPONENTE:'Coproponente',NOVO:'Novo',USADO:'Usado',valor:'Valor em atraso',quantidade:'Quantidade de parcelas'};
export function optionLabel(resource,row){
 const key=modelos[resource].keys.map(k=>row[k]).join(' / ');
 if(resource==='propostas'){const owner=row.participantes?.find(t=>t.papel==='TITULAR'),c=state.data.clientes.find(c=>c.cpf.trim()===owner?.cpf_cliente.trim());return '#'+key+(c?' · '+c.nome:'');}
 if(resource==='analises')return '#'+key+' · Proposta '+row.id_proposta+' · '+row.data;
 if(resource==='avaliacoes')return '#'+key+' · Proposta '+row.id_proposta+' · '+row.resultado;
 if(resource==='contratos')return 'Contrato #'+key+' · Proposta '+row.id_proposta;
 return (resource==='clientes'?cpf(key):key)+(row.nome||row.endereco?' · '+(row.nome||row.endereco):'');
}
export function optionsHtml(rows,value,label,key,placeholder='Selecione…'){
 return '<option value="">'+escape(placeholder)+'</option>'+rows.map(row=>'<option value="'+escape(row[key])+'" '+(String(row[key]).trim()===String(value??'').trim()?'selected':'')+'>'+escape(label(row))+'</option>').join('');
}
export function fieldHtml(f,value,locked=false){
 if(f.type==='participantes'||f.type==='alocacoes')return repeatHtml(f,value);
 const val=value??'',required=f.required?'required':'',isCpf=['cpf','cpf_cliente'].includes(f.name)&&!f.ref;
 let control;
 if(locked)control='<input name="'+f.name+'" value="'+escape(isCpf?cpf(val):val)+'" readonly aria-readonly="true">';
 else if(f.multiline)control='<textarea name="'+f.name+'" rows="3" '+required+' placeholder="Descreva o parecer…">'+escape(val)+'</textarea>';
 else if(f.ref){const key=modelos[f.ref].keys[0];control='<select name="'+f.name+'" '+required+'>'+optionsHtml(state.data[f.ref],val,r=>optionLabel(f.ref,r),key)+'</select>';}
 else if(f.type==='boolean')control='<select name="'+f.name+'" '+required+'>'+optionsHtml([{key:'true',name:'Sim'},{key:'false',name:'Não'}],val,r=>r.name,'key')+'</select>';
 else if(f.choices)control='<select name="'+f.name+'" '+required+'>'+optionsHtml(f.choices.map(x=>({key:x})),val,r=>choiceLabels[r.key]||r.key,'key')+'</select>';
 else if(f.type==='number'){
  const formatted=typeof val==='number'?val.toLocaleString('pt-BR',{maximumFractionDigits:8,minimumFractionDigits:monetario(f.name)?2:0}):val;
  control='<div class="input-wrap">'+(monetario(f.name)?'<span class="input-prefix">R$</span>':'')+'<input name="'+f.name+'" type="text" inputmode="decimal" value="'+escape(formatted)+'" '+required+' placeholder="'+(monetario(f.name)?'0,00':'0')+'" '+(monetario(f.name)?'data-money':'')+'></div>';
 }else control='<input name="'+f.name+'" type="'+(f.type==='integer'?'number':f.type==='date'?'date':isCpf?'text':f.name.includes('email')?'email':'text')+'" value="'+escape(isCpf?cpf(val):val)+'" '+required+' '+(f.type==='integer'?'step="1" min="'+(f.min??-2147483648)+'" max="'+(f.max??2147483647)+'"':'')+' '+(isCpf?'maxlength="11" minlength="11" inputmode="numeric" pattern="[0-9]{11}" placeholder="00000000000" title="Informe exatamente 11 dígitos, sem pontuação" data-cpf':f.max?'maxlength="'+f.max+'"':'')+'>';
 return '<label class="field '+(f.multiline?'wide':'')+(locked?' locked':'')+'" data-field="'+f.name+'"><span>'+escape(f.label)+(f.required?' <b class="required">*</b>':'')+(locked?' <small>Fixo</small>':'')+'</span>'+control+'</label>';
}
function repeatHtml(f,values){return '<section class="repeat" data-repeat="'+f.name+'"><div class="repeat-header"><div><h3>'+escape(f.label)+'</h3><p>'+(f.name==='participantes'?'Escolha um titular e adicione os coproponentes.':'Distribua o valor entre as parcelas do contrato.')+'</p></div></div><div class="repeat-rows">'+(values?.length?values:[{}]).map(v=>repeatRow(f.name,v)).join('')+'</div><div class="repeat-actions"><button type="button" class="secondary" data-add>Adicionar linha</button>'+(f.name==='alocacoes'?'<button type="button" class="text-button" data-distribute>Distribuir automaticamente</button>':'')+'</div></section>';}
export function repeatRow(name,row={},options={}){
 let fields;
 if(name==='participantes')fields=[{name:'cpf_cliente',label:'Cliente',ref:'clientes',required:true},{name:'papel',label:'Papel',choices:['TITULAR','COPROPONENTE'],required:true},{name:'renda_comprometida',label:'Renda comprometida (R$)',type:'number',required:true}];
 else fields=[{name:'numero_parcela',label:'Parcela',type:'integer',required:true},{name:'valor_alocado',label:'Valor alocado (R$)',type:'number',required:true}];
 return '<div class="repeat-row">'+fields.map(f=>{
  if(name==='alocacoes'&&f.name==='numero_parcela')return '<label class="field"><span>Parcela <b class="required">*</b></span><select name="numero_parcela" required>'+optionsHtml(options.parcelas||[],row.numero_parcela,p=>'Parcela '+p.numero+' · Saldo R$ '+Number(p.saldo).toLocaleString('pt-BR',{minimumFractionDigits:2}),'numero',options.parcelas?'Selecione a parcela':'Selecione um contrato')+'</select></label>';
  return fieldHtml(f,row[f.name]);
 }).join('')+'<button type="button" class="remove-row" data-remove aria-label="Remover linha">×</button></div>';
}
