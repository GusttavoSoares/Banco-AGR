import { blocoSQL } from './comum_sql.js';

// Proteções executadas sob a mesma trava e transação das gravações.
export function protecoesSQL(recurso, operacao) {
  if (recurso === 'propostas' && operacao !== 'inserir') {
    return blocoSQL(`
      SELECT * INTO anterior FROM Proposta WHERE id=codigo;
      IF EXISTS(SELECT 1 FROM Contrato WHERE id_proposta=codigo AND data_assinatura IS NOT NULL)
        AND (${operacao === 'excluir' ? 'true' : "anterior.id_imovel IS DISTINCT FROM (j->>'id_imovel')::integer"})
      THEN RAISE EXCEPTION 'O imóvel da proposta assinada não pode ser alterado.'; END IF;
    `, 'anterior Proposta%ROWTYPE;');
  }
  if (recurso === 'contratos' && operacao === 'atualizar') {
    return blocoSQL(`
      SELECT * INTO anterior FROM Contrato WHERE numero=codigo;
      IF anterior.data_assinatura IS NOT NULL
         AND anterior.data_assinatura IS DISTINCT FROM nullif(j->>'data_assinatura','')::date
      THEN RAISE EXCEPTION 'A assinatura já registrada é imutável.'; END IF;
      novo := jsonb_populate_record(NULL::Contrato,j);
      IF ROW(novo.id_proposta,novo.id_analise,novo.id_avaliacao,novo.valor_contratado,novo.sistema_amortizacao,novo.perc_multa,novo.taxa_mora_diaria)
       IS DISTINCT FROM ROW(anterior.id_proposta,anterior.id_analise,anterior.id_avaliacao,anterior.valor_contratado,anterior.sistema_amortizacao,anterior.perc_multa,anterior.taxa_mora_diaria)
      THEN RAISE EXCEPTION 'As condições do cronograma são fixadas na criação do contrato.'; END IF;
    `, 'anterior Contrato%ROWTYPE; novo Contrato%ROWTYPE;');
  }
  if (recurso === 'parcelas' && operacao === 'atualizar') {
    return blocoSQL(`
      SELECT * INTO anterior FROM Parcela WHERE numero=codigo AND numero_contrato=(j->>'numero_contrato')::integer;
      novo := jsonb_populate_record(NULL::Parcela,j);
      IF ROW(novo.numero_contrato,novo.numero,novo.data_vencimento,novo.valor_base)
        IS DISTINCT FROM ROW(anterior.numero_contrato,anterior.numero,anterior.data_vencimento,anterior.valor_base)
      THEN RAISE EXCEPTION 'O número, vencimento e valor-base do cronograma são fixos.'; END IF;
      IF novo.encargos IS DISTINCT FROM anterior.encargos AND (
        EXISTS(SELECT 1 FROM Distribui_Se_Em WHERE numero_contrato=anterior.numero_contrato AND numero_parcela=anterior.numero)
        OR EXISTS(SELECT 1 FROM Contrato WHERE numero=anterior.numero_contrato AND situacao_formal='ENCERRADO'))
      THEN RAISE EXCEPTION 'Encargos não podem mudar depois de pagamento da parcela ou encerramento do contrato.'; END IF;
    `, 'anterior Parcela%ROWTYPE; novo Parcela%ROWTYPE;');
  }
  return '';
}
