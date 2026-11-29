export const monetario=name=>/^(valor_|renda_|limite_aprovado$|encargos$|saldo$|saldo_total$|prestacao_|total_credito$)/.test(name);
export function parseNumero(value,money=false){
 if(value===null||value===undefined||String(value).trim()==='')return null;
 if(typeof value==='number')return Number.isFinite(value)?value:NaN;
 let text=String(value).trim().replace(/^R\$\s*/,'').replace(/\s/g,'');
 if(text.includes(',')){
  if(!/^-?(?:\d{1,3}(?:\.\d{3})+|\d+),\d+$/.test(text))return NaN;
  text=text.replaceAll('.','').replace(',','.');
 }else if(money&&/^-?[1-9]\d{0,2}(?:\.\d{3})+$/.test(text))text=text.replaceAll('.','');
 if(!/^-?\d+(?:\.\d+)?$/.test(text))return NaN;
 const number=Number(text);return Number.isFinite(number)?number:NaN;
}
export const digits=value=>String(value??'').replace(/\D/g,'');
export const cpf=value=>String(value??'').trim();
export const cents=value=>Math.round(Number(value)*100);
export const localDate=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo'}).format(new Date());
export const fold=value=>String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
