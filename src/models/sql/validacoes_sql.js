import { blocoSQL, prestacaoSQL } from './comum_sql.js';
import { saldosSQL } from './saldos_sql.js';

// Executado antes de confirmar todas as escritas da aplicação.
export const VALIDAR_TUDO = blocoSQL(`
 IF EXISTS(SELECT 1 FROM Imovel i LEFT JOIN Casa h ON h.id_imovel=i.id LEFT JOIN Apartamento a ON a.id_imovel=i.id
 WHERE (CASE WHEN h.id_imovel IS NULL THEN 0 ELSE 1 END)+(CASE WHEN a.id_imovel IS NULL THEN 0 ELSE 1 END)<>1)
 THEN RAISE EXCEPTION 'Todo imóvel deve ser exclusivamente casa ou apartamento.'; END IF;
 IF EXISTS(SELECT 1 FROM Proposta p WHERE (SELECT count(*) FROM Participa x WHERE x.id_proposta=p.id AND x.papel='TITULAR')<>1)
 THEN RAISE EXCEPTION 'Cada proposta deve possuir exatamente um titular.'; END IF;
 IF EXISTS(SELECT 1 FROM Contrato c JOIN Analise_de_credito a ON a.id=c.id_analise
 JOIN Avaliacao v ON v.id=c.id_avaliacao JOIN Proposta p ON p.id=c.id_proposta
 WHERE a.id_proposta<>c.id_proposta OR v.id_proposta<>c.id_proposta OR a.resultado IS DISTINCT FROM true
 OR v.resultado<>'APTO' OR NOT v.parecer_tecnico OR p.situacao<>'APROVADA'
 OR c.valor_contratado>a.limite_aprovado OR c.qtd_parcelas<>a.prazo_aprovado
 OR abs(c.taxa_juros_anual::numeric-((power(1+a.taxa_mensal_aprovada::numeric/100,12)-1)*100))>0.00001
 OR (c.data_assinatura IS NOT NULL AND
 (c.data_assinatura<a.data OR c.data_assinatura> a.prazo_validade OR c.data_assinatura<v.data OR c.data_assinatura>v.prazo_validade))
 OR ${prestacaoSQL("c.valor_contratado","a.taxa_mensal_aprovada::numeric","c.qtd_parcelas","c.sistema_amortizacao::text")}>
 (SELECT coalesce(sum(x.renda_comprometida),0) FROM Participa x WHERE x.id_proposta=c.id_proposta)*a.perc_comprometimento/100)
 THEN RAISE EXCEPTION 'Contrato incompatível com proposta, documentos, crédito ou capacidade de pagamento.'; END IF;
 IF EXISTS(SELECT p.id_imovel FROM Contrato c JOIN Proposta p ON p.id=c.id_proposta
 WHERE c.situacao_formal<>'ENCERRADO' GROUP BY p.id_imovel HAVING count(*)>1)
 THEN RAISE EXCEPTION 'O imóvel já possui contrato não encerrado.'; END IF;
 IF EXISTS(SELECT 1 FROM Contrato c WHERE
 (SELECT count(*) FROM Parcela p WHERE p.numero_contrato=c.numero)<>c.qtd_parcelas
 OR (SELECT min(numero) FROM Parcela p WHERE p.numero_contrato=c.numero)<>1
 OR (SELECT max(numero) FROM Parcela p WHERE p.numero_contrato=c.numero)<>c.qtd_parcelas)
 THEN RAISE EXCEPTION 'O cronograma deve conter as parcelas de 1 até a quantidade contratada.'; END IF;
 IF EXISTS(SELECT 1 FROM Registro r JOIN Contrato c ON c.numero=r.numero_contrato
 JOIN Proposta p ON p.id=c.id_proposta JOIN Imovel i ON i.id=p.id_imovel
 WHERE r.cns_cartorio<>i.cns_cartorio OR c.data_assinatura IS NULL OR r.data<c.data_assinatura)
 THEN RAISE EXCEPTION 'Registro exige assinatura anterior e o cartório responsável pelo imóvel.'; END IF;
 IF EXISTS(SELECT 1 FROM Pagamento g JOIN Contrato c ON c.numero=g.numero_contrato
 WHERE c.data_assinatura IS NULL OR g.data<c.data_assinatura
 OR NOT EXISTS(SELECT 1 FROM Participa x WHERE x.id_proposta=c.id_proposta AND x.cpf_cliente=g.cpf_cliente)
 OR g.valor_total<>(SELECT coalesce(sum(d.valor_alocado),0) FROM Distribui_Se_Em d WHERE d.id_pagamento=g.id))
 THEN RAISE EXCEPTION 'Pagamento exige participante do contrato, data válida e alocações iguais ao valor total.'; END IF;

 IF EXISTS(
 ${saldosSQL("greatest(CURRENT_DATE,coalesce((SELECT max(g.data) FROM Pagamento g WHERE g.numero_contrato=c.numero),CURRENT_DATE))")}
 SELECT 1 FROM saldos_calculados WHERE saldo<0
 ) THEN RAISE EXCEPTION 'A alocação ultrapassa o saldo devedor da parcela.'; END IF;
 IF EXISTS(
 ${saldosSQL("CURRENT_DATE")}
 SELECT 1 FROM saldos_calculados s JOIN Contrato c ON c.numero=s.numero_contrato
 WHERE c.situacao_formal='ENCERRADO' AND s.saldo>0
 ) THEN RAISE EXCEPTION 'Quite o saldo antes de encerrar o contrato.'; END IF;
`);
