import { readFile } from 'node:fs/promises';
import { modelos } from '../shared/campos.js';
import { Erro } from '../utils/erro.js';

const grupos={
 clientes:'clientes',participantes:'clientes',
 imoveis:'imoveis',casas:'imoveis',apartamentos:'imoveis',
 propostas:'propostas',analises:'analises',avaliacoes:'analises',
 contratos:'contratos',registros:'contratos',parcelas:'contratos',
 pagamentos:'pagamentos',distribuicoes:'pagamentos',
 agencias:'cadastros',funcionarios:'cadastros',cartorios:'cadastros'
};
const relatorios=['credito','atrasos','devedores','ranking','tramitacao','historico','carteira','capacidade','situacao','extrato'];
const modulos=['main','estado','api','ui','camposForm','formularios','cadastros','dashboard','relatorios','clientesAutocomplete','icones','numeros','configuracao'];
const arquivos={
 '/css/styles.css':{file:new URL('../../public/css/styles.css',import.meta.url),type:'text/css; charset=utf-8'},
 '/css/clientes-autocomplete.css':{file:new URL('../../public/css/clientes-autocomplete.css',import.meta.url),type:'text/css; charset=utf-8'},
 '/js/campos.js':{file:new URL('../shared/campos.js',import.meta.url),type:'text/javascript; charset=utf-8'}
};
for(const nome of modulos)arquivos['/js/'+nome+'.js']={
 file:new URL('../../public/js/'+nome+'.js',import.meta.url),type:'text/javascript; charset=utf-8'
};
const headers=type=>({
 'Content-Type':type,'X-Content-Type-Options':'nosniff','Cache-Control':'no-store',
 'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; frame-ancestors 'none'"
});
export class ViewController {
 async exibir(req,res,caminho){
  if(!['GET','HEAD'].includes(req.method))throw new Erro('Página não encontrada.',404);
  if(Object.hasOwn(arquivos,caminho)){
   const a=arquivos[caminho],bytes=await readFile(a.file);
   res.writeHead(200,headers(a.type));res.end(req.method==='HEAD'?'':bytes);return;
  }
  let pagina='inicio',template='inicio';
  if(caminho!=='/'){
   const partes=caminho.split('/').filter(Boolean);
   if(partes[0]==='relatorios'&&partes.length===1){
    pagina='relatorios';template='relatorios';
   }else if(partes[0]==='relatorios'&&partes.length===2&&relatorios.includes(partes[1])){
    pagina='rel:'+partes[1];template='relatorios';
   }else if(partes.length===1&&Object.hasOwn(modelos,partes[0])&&Object.hasOwn(grupos,partes[0])){
    pagina=partes[0];template=grupos[pagina];
   }else throw new Erro('Página não encontrada.',404);
  }
  const [layout,conteudo]=await Promise.all([
   readFile(new URL('../views/layout.html',import.meta.url),'utf8'),
   readFile(new URL('../views/pages/'+template+'.html',import.meta.url),'utf8')
  ]);
  const html=layout.replace('{{pagina}}',pagina).replace('{{conteudo}}',conteudo);
  res.writeHead(200,headers('text/html; charset=utf-8'));res.end(req.method==='HEAD'?'':html);
 }
}
