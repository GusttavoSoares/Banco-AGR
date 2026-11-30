import { TRAVAR_ID, idsSQL } from './ids_sql.js';
import { protecoesSQL } from './protecoes_sql.js';
import { validarOperacaoSQL } from './validacoes_sql.js';

export function gravacaoSQL(recurso, operacao, sql) {
  const gerarID = operacao === 'inserir'
    ? idsSQL[recurso] || ''
    : '';

  return TRAVAR_ID
    + gerarID
    + "SET LOCAL agr.dados TO :'dados';\n"
    + protecoesSQL(recurso, operacao)
    + sql
    + '\n'
    + validarOperacaoSQL(recurso, operacao);
}