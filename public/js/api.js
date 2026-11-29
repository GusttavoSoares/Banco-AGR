import { state } from './estado.js';
export async function api(path,method='GET',body){
 const response=await fetch('/api/'+path,{method,headers:method==='GET'?{}:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});
 const value=await response.json();if(!response.ok)throw new Error(value.error||'Falha na operação.');return value;
}

export async function atualizarDados(){state.data=await api('dados');return state.data;}
