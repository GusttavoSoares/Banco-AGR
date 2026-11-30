import { TRAVAR_ID, idsSQL } from './ids_sql.js';
import { protecoesSQL } from './protecoes_sql.js';
import { VALIDAR_TUDO } from './validacoes_sql.js';

// Todas as escritas passam aqui. executar(..., {transaction:true}) mantém
// trava, ID, dados principais, dependentes e validação na mesma transação.
export function gravacaoSQL(recurso, operacao, sql) {
  const gerarID = operacao === 'inserir' ? idsSQL[recurso] || '' : '';
  return TRAVAR_ID + gerarID + "SET LOCAL agr.dados TO :'dados';\n"
    + protecoesSQL(recurso, operacao) + sql + '\n' + VALIDAR_TUDO;
}
