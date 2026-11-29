import { state } from './estado.js';
export async function api(path,method='GET',body){
 let response;
 try{response=await fetch('/api/'+path,{method,cache:'no-store',headers:method==='GET'?{}:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});}
 catch{throw new Error('O servidor não respondeu. Confira se o terminal da aplicação continua aberto.');}
 let value;try{value=await response.json();}catch{throw new Error('O endereço aberto não retornou a API da aplicação. Acesse http://localhost:3000.');}
 if(!response.ok)throw new Error(value.error||'Não foi possível concluir a operação.');return value;
}
export async function atualizarDados(){const data=await api('dados');state.data=data;return data;}
