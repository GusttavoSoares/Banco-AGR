// Monta blocos anônimos executados pelo psql na transação corrente.
// Os valores vêm do JSON parametrizado; não há criação de funções no banco.
export function blocoSQL(corpo, declaracoes = '') {
  return `DO $agr_exec$
DECLARE
  j JSONB := current_setting('agr.dados')::jsonb;
  codigo INTEGER := coalesce((j->>'id')::integer,(j->>'numero')::integer);
  ${declaracoes}
BEGIN
  ${corpo}
END
$agr_exec$;\n`;
}

// Argumentos são expressões SQL fixas do código, nunca texto da requisição.
export function prestacaoSQL(valor, taxa, prazo, sistema) {
  return `(CASE WHEN (${prazo})<=0 OR (${valor}) IS NULL OR (${taxa}) IS NULL THEN NULL
    WHEN (${taxa})=0 THEN round((${valor})::numeric/(${prazo}),2)
    WHEN (${sistema})='SAC' THEN round((${valor})::numeric/(${prazo})+(${valor})::numeric*(${taxa})::numeric/100,2)
    ELSE round((${valor})::numeric*((${taxa})::numeric/100)/(1-power(1+(${taxa})::numeric/100,-(${prazo}))),2) END)`;
}

// Identificadores abaixo são fornecidos somente pelos mapas internos de SQL.
export function conferirExistenciaSQL(tabela, chave) {
  return `IF coalesce((j->>'_editar')::boolean,false) THEN
    IF NOT EXISTS(SELECT 1 FROM ${tabela} WHERE ${chave}=codigo) THEN
      RAISE EXCEPTION 'Registro não encontrado.';
    END IF;
  ELSIF EXISTS(SELECT 1 FROM ${tabela} WHERE ${chave}=codigo) THEN
    RAISE EXCEPTION 'Já existe um registro com esse identificador.';
  END IF;`;
}
