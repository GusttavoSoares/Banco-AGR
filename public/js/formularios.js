import { state, modelos } from './estado.js';
import { api, atualizarDados } from './api.js';
import { $, open, close, toast, pathOf, keyOf } from './ui.js';
import { fieldHtml, repeatRow } from './camposForm.js';
export function formulario(record=null,onSaved=()=>{}){
 const resource=state.page,model=modelos[resource];
 const hint=resource==='parcelas'?'Edite somente os encargos lançados. Eles ficam bloqueados depois que a parcela recebe pagamento.':resource==='contratos'?'O prazo e a taxa anual vêm da análise selecionada. O cronograma PRICE/SAC é gerado na criação. Depois, só a situação, assinatura e responsável podem ser atualizados.':resource==='propostas'?'Inclua exatamente um titular. Os participantes ficam congelados após a assinatura.':resource==='pagamentos'?'A soma das alocações deve ser igual ao pagamento. Selecione parcelas do mesmo contrato.':model.historico?'Histórico preservado: cadastre um novo evento para uma nova decisão.':'';
 open((record?'Editar: ':'Novo cadastro: ')+model.label,(hint?'<p class="notice">'+hint+'</p>':'')+'<form id="record-form"><div class="form-grid">'+model.fields.map(f=>fieldHtml(f,record?.[f.name],!!record&&(model.keys.includes(f.name)||(model.editaveis&&!model.editaveis.includes(f.name))))).join('')+'</div><p class="form-error" role="alert"></p><div class="form-footer"><small>* Campos obrigatórios</small><button type="submit" class="primary">Salvar</button></div></form>');
 const form=$('#record-form');
 if(resource==='contratos'&&!record)form.elements.namedItem('primeiro_vencimento').required=true;
 form.addEventListener('click',event=>{
  const add=event.target.closest('[data-add]');
  if(add){const group=add.closest('[data-repeat]');group.querySelector('.repeat-rows').insertAdjacentHTML('beforeend',repeatRow(group.dataset.repeat,{}));}
  const remove=event.target.closest('[data-remove]');if(remove)remove.closest('.repeat-row').remove();
 });
 const subtype=form.elements.namedItem('tipo');
 if(subtype){
  const refresh=()=>{for(const name of ['area_terreno','qtd_pavimento','possui_quintal','numero_unidade','andar','nome_condominio','valor_condominio','qtd_vagas']){
   const el=form.elements.namedItem(name),house=['area_terreno','qtd_pavimento','possui_quintal'].includes(name);
   el.closest('label').hidden=(house?subtype.value!=='CASA':subtype.value!=='APARTAMENTO');
   el.required=!el.closest('label').hidden;
  }};subtype.onchange=refresh;refresh();
 }

 form.onsubmit=async event=>{
  event.preventDefault();const submit=form.querySelector('[type=submit]');submit.disabled=true;
  try{
   const values={};for(const f of model.fields){if(f.type==='participantes'||f.type==='alocacoes'){
     values[f.name]=[...form.querySelector('[data-repeat="'+f.name+'"]').querySelectorAll('.repeat-row')].map(row=>Object.fromEntries([...row.querySelectorAll('input,select')].map(el=>[el.name,el.type==='number'?Number(el.value):el.value])));continue;
    }
    const v=form.elements.namedItem(f.name).value;values[f.name]=v===''?null:f.type==='integer'||f.type==='number'?Number(v):f.type==='boolean'?v==='true':v;}
   await api(record?pathOf(resource,keyOf(resource,record)):resource,record?'PUT':'POST',values);
   close();await atualizarDados();onSaved();toast('Registro salvo.');
  }catch(error){form.querySelector('.form-error').textContent=error.message;}finally{submit.disabled=false;}
 };
}
