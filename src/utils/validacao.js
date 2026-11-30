import { Erro } from './erro.js';

export function campoValor(field,value){
  if(value===null||value===undefined||(typeof value==='string'&&value.trim()==='')){
    if(field.required)throw new Erro(field.label+': campo obrigatório.');
    return null;
  }
  if(field.type==='participantes'||field.type==='alocacoes'){
    if(!Array.isArray(value)||value.length===0)throw new Erro(field.label+': inclua pelo menos uma linha.');
    const schema=field.type==='participantes'?
      [{name:'cpf_cliente',label:'CPF',type:'text',required:true,max:11},{name:'papel',label:'Papel',type:'text',required:true,choices:['TITULAR','COPROPONENTE']},{name:'renda_comprometida',label:'Renda',type:'number',required:true}]:
      [{name:'numero_parcela',label:'Parcela',type:'integer',required:true},{name:'valor_alocado',label:'Valor',type:'number',required:true}];
    return value.map(row=>validar({fields:schema},row));
  }
  if(field.type==='integer'||field.type==='number'){
    if(!['string','number'].includes(typeof value)||String(value).trim()==='')throw new Erro(field.label+': número inválido.');
    const n=Number(value);
    if(!Number.isFinite(n)||(field.type==='integer'&&(!Number.isInteger(n)||n< -2147483648||n>2147483647)))throw new Erro(field.label+': número inválido.');
    return n;
  }
  if(field.type==='boolean'){
    if(value===true||value==='true')return true;
    if(value===false||value==='false')return false;
    throw new Erro(field.label+': selecione Sim ou Não.');
  }
  if(typeof value!=='string'||value.includes('\0'))throw new Erro(field.label+': texto inválido.');
  if(['cpf','cpf_cliente'].includes(field.name)&&! /^[0-9]{11}$/.test(value))throw new Erro(field.label+': informe exatamente 11 dígitos, sem pontuação.');
  if(field.type==='date'){
    const d=new Date(value+'T00:00:00Z');
    if(!/^\d{4}-\d{2}-\d{2}$/.test(value)||Number.isNaN(d.getTime())||d.toISOString().slice(0,10)!==value)throw new Erro(field.label+': data inválida.');
    return value;
  }
  if(field.max&&value.length>field.max)throw new Erro(field.label+': use até '+field.max+' caracteres.');
  if(field.choices&&!field.choices.includes(value))throw new Erro(field.label+': opção inválida.');
  return value;
}
export function validar(modelo,body){
  if(!body||typeof body!=='object'||Array.isArray(body))throw new Erro('Envie um objeto JSON.');
  const result={};
  for(const name of Object.keys(body))if(!modelo.fields.some(f=>f.name===name))throw new Erro('Campo inexistente na tabela: '+name);
  for(const f of modelo.fields)result[f.name]=campoValor(f,body[f.name]);
  return result;
}

export function validarFiltros(params) {
  const today = new Date().toISOString().slice(0, 10);
  const values = {
    cliente: params.get('cliente') || '',
    inicio: params.get('inicio') || today.slice(0, 4) + '-01-01',
    fim: params.get('fim') || today,
    referencia: params.get('referencia') || today,
    proposta: params.get('proposta') || '0',
    contrato: params.get('contrato') || '0',
    limite: params.get('limite') || '10',
    ordem: params.get('ordem') || 'valor',
    sistema: params.get('sistema') || 'PRICE',
    tipo: params.get('tipo') || '',
    condicao: params.get('condicao') || '',
    area_min: params.get('area_min') || '',
    area_max: params.get('area_max') || '',
    habitabilidade: params.get('habitabilidade') || '',
    cartorio: params.get('cartorio') || ''
  };

  campoValor(
  {
    name: 'cpf_cliente',
    type: 'text',
    label: 'Cliente'
  },
  values.cliente
);

  for (const name of ['inicio', 'fim', 'referencia']) {
    campoValor({ type: 'date', label: name, required: true }, values[name]);
  }
  for (const name of ['proposta', 'contrato', 'limite']) {
    campoValor({ type: 'integer', label: name, required: true }, values[name]);
  }
  if(values.inicio>values.fim)throw new Erro('A data inicial não pode ser posterior à data final.');
  if(Number(values.limite)<1||Number(values.limite)>1000)throw new Erro('Informe de 1 a 1000 clientes para o ranking.');
  if (!['valor', 'quantidade'].includes(values.ordem) ||
      !['PRICE', 'SAC'].includes(values.sistema)) {
    throw new Erro('Opção inválida.');
  }
  for (const name of ['area_min', 'area_max']) {
    if (values[name] !== '') {
      campoValor({ type: 'number', label: name }, values[name]);
    }
  }
  return values;
}
