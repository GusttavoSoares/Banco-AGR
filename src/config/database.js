import { spawn } from 'node:child_process';

export class BancoError extends Error {
  constructor(message,status=503,sqlstate=null){super(message);this.status=status;this.sqlstate=sqlstate;}
}
export function argumentosPSQL(values={}, transaction=false) {
  const args=['-X','-A','-t','-q','--no-password','--set=ON_ERROR_STOP=on','--set=VERBOSITY=verbose'];
  if(transaction)args.push('--single-transaction');
  for(const [name,value] of Object.entries(values)){
    if(!/^[a-z_][a-z0-9_]*$/.test(name))throw new BancoError('Parâmetro interno inválido.',500);
    const text=value===null||value===undefined?'':String(value);
    if(text.includes('\0'))throw new BancoError('O texto contém um caractere inválido.',422);
    args.push('--set='+name+'='+text);
  }
  args.push('--file=-');
  return args;
}
export function executar(sql, values={}, {transaction=false}={}) {
  return new Promise((resolve,reject)=>{
    const args=argumentosPSQL(values,transaction);
    const child=spawn(process.env.PSQL_PATH||'psql',args,{
      shell:false,windowsHide:true,
      env:{...process.env,PGCLIENTENCODING:'UTF8',PGCONNECT_TIMEOUT:'8',PGAPPNAME:'agr-aplicacao'}
    });
    let stdout='',stderr='',settled=false;
    const finish=(error,data)=>{if(settled)return;settled=true;clearTimeout(timer);error?reject(error):resolve(data);};
    const timer=setTimeout(()=>{finish(new BancoError('O PostgreSQL demorou para responder.'));child.kill();},15000);
    child.on('error',error=>finish(new BancoError(error.code==='ENOENT'?'psql não encontrado. Configure PSQL_PATH no .env.':'Não foi possível iniciar o psql.')));
    child.stdout.setEncoding('utf8');child.stderr.setEncoding('utf8');
    child.stdout.on('data',chunk=>{stdout+=chunk;if(stdout.length>16000000){finish(new BancoError('Resposta grande demais.',413));child.kill();}});
    child.stderr.on('data',chunk=>{stderr+=chunk;});
    child.stdin.on('error',()=>{});
    child.on('close',code=>{
      if(code!==0){
        return finish(erroPSQL(stderr));
      }
      try{finish(null,stdout.trim()?JSON.parse(stdout.trim()):null);}catch{finish(new BancoError('O PostgreSQL retornou uma resposta inesperada.',500));}
    });
    child.stdin.end(sql+'\n');
  });
}

// Exibe somente a mensagem primária: sem SQL, DETAIL ou valores de registros.
export function erroPSQL(stderr){
 let texto=String(stderr||'');if(process.env.PGPASSWORD)texto=texto.replaceAll(process.env.PGPASSWORD,'[senha omitida]');
 const match=texto.match(/(?:ERROR|ERRO|FATAL|PANIC):\s*([0-9A-Z]{5}):\s*([^\r\n]+)/i);
 const code=match?.[1]?.toUpperCase(),primary=match?.[2]?.trim();
 const messages={23505:'Já existe um registro com essa chave.',23503:'O registro está relacionado a outro cadastro ou a referência não existe.',23502:'Preencha os campos obrigatórios.',23514:'O valor não é aceito pelas regras do seu banco.',22003:'O número informado excede o tamanho aceito pelo banco.',22001:'Um texto excedeu o tamanho definido na tabela.',22007:'Data inválida.',22008:'Data inválida.','22P02':'Um campo tem valor incompatível com seu tipo.','42P01':'Tabela não encontrada na conexão atual.','42703':'Campo não encontrado na conexão atual.','42883':'Função ou operador não encontrado.','42702':'A consulta contém uma referência ambígua.','42601':'A consulta contém um erro de sintaxe.','28P01':'Confira o usuário e a senha do PostgreSQL.','3D000':'O banco configurado não existe.'};
 const connection=/channel binding/i.test(texto)?'O cliente psql não conseguiu negociar channel binding. Confira a versão do psql e PGCHANNELBINDING.':/no password supplied/i.test(texto)?'A senha não foi enviada. Confira PGPASSWORD no .env.':/could not translate host name|Name or service not known/i.test(texto)?'Não foi possível localizar o host. Confira PGHOST e a internet.':/Connection refused|could not connect|timeout expired|connection.*failed/i.test(texto)?'Não foi possível conectar ao PostgreSQL. Confira host, porta, internet e SSL.':null;
 let message=code==='P0001'?primary:messages[code]||primary||connection||'O psql encerrou sem uma resposta válida. Execute npm run diagnostico:relatorios para obter o diagnóstico.';
 if(primary&&code?.startsWith('42')&&primary!==message)message+=' '+primary;
 if(code)message+=' [SQLSTATE '+code+']';
 return new BancoError(message,code==='P0001'||code?.startsWith('22')?422:code?.startsWith('23')?409:code?.startsWith('42')?500:503,code||null);
}
