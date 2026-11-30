// Cálculo somente de leitura, equivalente à convenção de saldo já definida.
// CTEs existem apenas durante a consulta; nenhum objeto é criado no banco.
export function saldosSQL(referencia = ":'referencia'::date") {
return `
WITH RECURSIVE base_parcelas AS MATERIALIZED (
 SELECT p.numero_contrato,p.numero,p.data_vencimento,
 (p.valor_base+p.encargos)::numeric principal,
 c.taxa_mora_diaria::numeric mora,c.perc_multa::numeric multa_percentual,
 (${referencia})::date referencia
 FROM Parcela p JOIN Contrato c ON c.numero=p.numero_contrato
), eventos_saldo AS MATERIALIZED (
 SELECT d.numero_contrato,d.numero_parcela,g.data,d.valor_alocado::numeric valor_alocado,
 row_number() OVER(PARTITION BY d.numero_contrato,d.numero_parcela ORDER BY g.data,g.id) ordem
 FROM Distribui_Se_Em d JOIN Pagamento g ON g.id=d.id_pagamento
 JOIN base_parcelas b ON b.numero_contrato=d.numero_contrato AND b.numero=d.numero_parcela
 WHERE g.data<=b.referencia
), evolucao_saldo AS (
 SELECT b.numero_contrato,b.numero,b.data_vencimento,b.mora,b.multa_percentual,b.referencia,
 0::bigint ordem,b.principal,0::numeric acrescimos,b.data_vencimento ultima,false multa_aplicada
 FROM base_parcelas b
 UNION ALL
 SELECT b.numero_contrato,b.numero,b.data_vencimento,b.mora,b.multa_percentual,b.referencia,
 e.ordem,b.principal-(e.valor_alocado-abate.valor),atual.total-abate.valor,
 CASE WHEN e.data>b.data_vencimento AND b.principal>0 THEN e.data ELSE b.ultima END,
 b.multa_aplicada OR (e.data>b.data_vencimento AND b.principal>0)
 FROM evolucao_saldo b JOIN eventos_saldo e
 ON e.numero_contrato=b.numero_contrato AND e.numero_parcela=b.numero AND e.ordem=b.ordem+1
 CROSS JOIN LATERAL (
 SELECT b.acrescimos+CASE WHEN e.data>b.data_vencimento AND b.principal>0
 THEN b.principal*b.mora/100*greatest(0,e.data-b.ultima)
 +CASE WHEN NOT b.multa_aplicada THEN b.principal*b.multa_percentual/100 ELSE 0 END
 ELSE 0 END total
 ) atual
 CROSS JOIN LATERAL (SELECT least(atual.total,e.valor_alocado) valor) abate
), ultimo_saldo AS (
 SELECT DISTINCT ON(numero_contrato,numero) * FROM evolucao_saldo
 ORDER BY numero_contrato,numero,ordem DESC
), saldos_calculados AS MATERIALIZED (
 SELECT b.numero_contrato,b.numero,
 round(b.principal+b.acrescimos+CASE WHEN b.referencia>b.data_vencimento AND b.principal>0
 THEN b.principal*b.mora/100*greatest(0,b.referencia-b.ultima)
 +CASE WHEN NOT b.multa_aplicada THEN b.principal*b.multa_percentual/100 ELSE 0 END
 ELSE 0 END,2) saldo
 FROM ultimo_saldo b
)
`;
}
export const SALDOS_CTE = saldosSQL();
