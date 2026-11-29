import { SALDOS_CTE } from './saldos_sql.js';
export const relatorios={
credito:`
SELECT json_build_array(json_build_object('inicio',:'inicio','fim',:'fim','total_credito',
 coalesce(sum(valor_contratado),0),'quantidade',count(*))) FROM Contrato
WHERE data_assinatura BETWEEN :'inicio'::date AND :'fim'::date;`,
atrasos:SALDOS_CTE+`
SELECT coalesce(json_agg(x ORDER BY vencimento,contrato,parcela),'[]') FROM (
 SELECT c.numero contrato,p.numero parcela,p.data_vencimento vencimento,to_char(p.data_vencimento,'YYYY-MM') mes,
 cl.cpf,cl.nome,cl.telefone,(SELECT sc.saldo FROM saldos_calculados sc WHERE sc.numero_contrato=c.numero AND sc.numero=p.numero) saldo
 FROM Parcela p JOIN Contrato c ON c.numero=p.numero_contrato
 JOIN Participa t ON t.id_proposta=c.id_proposta AND t.papel='TITULAR'
 JOIN Cliente cl ON cl.cpf=t.cpf_cliente
 WHERE c.data_assinatura<=:'referencia'::date AND p.data_vencimento<:'referencia'::date
 AND (SELECT sc.saldo FROM saldos_calculados sc WHERE sc.numero_contrato=c.numero AND sc.numero=p.numero)>0) x;`,
devedores:SALDOS_CTE+`
SELECT coalesce(json_agg(x ORDER BY valor_total DESC),'[]') FROM (
 SELECT cl.cpf,cl.nome,cl.telefone,count(*) parcelas_em_atraso,
 sum((SELECT sc.saldo FROM saldos_calculados sc WHERE sc.numero_contrato=c.numero AND sc.numero=p.numero)) valor_total
 FROM Parcela p JOIN Contrato c ON c.numero=p.numero_contrato
 JOIN Participa t ON t.id_proposta=c.id_proposta AND t.papel='TITULAR' JOIN Cliente cl ON cl.cpf=t.cpf_cliente
 WHERE c.data_assinatura<=:'referencia'::date AND p.data_vencimento<:'referencia'::date
 AND (SELECT sc.saldo FROM saldos_calculados sc WHERE sc.numero_contrato=c.numero AND sc.numero=p.numero)>0 GROUP BY cl.cpf,cl.nome,cl.telefone) x;`,
ranking:SALDOS_CTE+`, saldos AS MATERIALIZED (
 SELECT t.cpf_cliente,(SELECT sc.saldo FROM saldos_calculados sc WHERE sc.numero_contrato=c.numero AND sc.numero=p.numero) saldo
 FROM Parcela p
 JOIN Contrato c ON c.numero=p.numero_contrato
 JOIN Participa t ON t.id_proposta=c.id_proposta AND t.papel='TITULAR'
 WHERE c.data_assinatura<=:'fim'::date
 AND p.data_vencimento BETWEEN :'inicio'::date AND :'fim'::date
 AND p.data_vencimento<:'fim'::date
), por_cliente AS (
 SELECT cl.cpf,cl.nome,cl.telefone,count(*) quantidade,sum(s.saldo) valor_total
 FROM saldos s JOIN Cliente cl ON cl.cpf=s.cpf_cliente
 WHERE s.saldo>0
 GROUP BY cl.cpf,cl.nome,cl.telefone
), maiores AS (
 SELECT * FROM por_cliente
 ORDER BY CASE WHEN :'ordem'='quantidade' THEN quantidade END DESC,
 CASE WHEN :'ordem'='valor' THEN valor_total END DESC,cpf
 LIMIT :'limite'::integer
)
SELECT coalesce(json_agg(m ORDER BY
 CASE WHEN :'ordem'='quantidade' THEN m.quantidade END DESC,
 CASE WHEN :'ordem'='valor' THEN m.valor_total END DESC,m.cpf),'[]'::json)
FROM maiores m;`,
tramitacao:`
SELECT coalesce(json_agg(x ORDER BY id),'[]') FROM (
 SELECT p.id,p.situacao,
 NOT EXISTS(SELECT 1 FROM Analise_de_credito a WHERE a.id_proposta=p.id AND a.resultado IS NOT NULL) sem_analise_conclusiva,
 NOT EXISTS(SELECT 1 FROM Avaliacao v WHERE v.id_proposta=p.id) sem_avaliacao,
 EXISTS(SELECT 1 FROM Contrato c WHERE c.id_proposta=p.id AND NOT EXISTS(SELECT 1 FROM Registro r WHERE r.numero_contrato=c.numero)) aguardando_registro
 FROM Proposta p WHERE NOT EXISTS(SELECT 1 FROM Analise_de_credito a WHERE a.id_proposta=p.id AND a.resultado IS NOT NULL)
 OR NOT EXISTS(SELECT 1 FROM Avaliacao v WHERE v.id_proposta=p.id)
 OR EXISTS(SELECT 1 FROM Contrato c WHERE c.id_proposta=p.id AND NOT EXISTS(SELECT 1 FROM Registro r WHERE r.numero_contrato=c.numero))) x;`,
historico:`
SELECT coalesce(json_agg(x ORDER BY data,tipo,id),'[]') FROM (
 SELECT a.id,a.id_proposta,'ANALISE' tipo,a.data,f.nome responsavel,a.resultado::text resultado,a.parecer,
 a.limite_aprovado valor,a.prazo_validade,
 EXISTS(SELECT 1 FROM Contrato c WHERE c.id_analise=a.id) selecionado
 FROM Analise_de_credito a JOIN Funcionario f ON f.matricula=a.matricula_funcionario
 WHERE a.id_proposta=:'proposta'::integer
 UNION ALL
 SELECT v.id,v.id_proposta,'AVALIACAO',v.data,f.nome,v.resultado,v.parecer,v.valor_avaliado,v.prazo_validade,
 EXISTS(SELECT 1 FROM Contrato c WHERE c.id_avaliacao=v.id)
 FROM Avaliacao v JOIN Funcionario f ON f.matricula=v.matricula_funcionario WHERE v.id_proposta=:'proposta'::integer) x;`,
carteira:`
SELECT coalesce(json_agg(x ORDER BY id),'[]') FROM (
 SELECT i.id,i.matricula,i.endereco,i.area_construida,i.condicao,i.habitabilidade,i.cns_cartorio,c.nome cartorio,
 CASE WHEN h.id_imovel IS NOT NULL THEN 'CASA' ELSE 'APARTAMENTO' END tipo
 FROM Imovel i JOIN Cartorio c ON c.cns=i.cns_cartorio LEFT JOIN Casa h ON h.id_imovel=i.id
 WHERE (:'tipo'='' OR :'tipo'=CASE WHEN h.id_imovel IS NOT NULL THEN 'CASA' ELSE 'APARTAMENTO' END)
 AND (:'condicao'='' OR i.condicao::text=:'condicao')
 AND (:'area_min'='' OR i.area_construida>=nullif(:'area_min','')::float)
 AND (:'area_max'='' OR i.area_construida<=nullif(:'area_max','')::float)
 AND (:'habitabilidade'='' OR i.habitabilidade=nullif(:'habitabilidade','')::boolean)
 AND (:'cartorio'='' OR i.cns_cartorio=:'cartorio')) x;`,
capacidade:`
SELECT json_build_array(json_build_object('proposta',p.id,'valor_solicitado',p.valor_solicitado,
 'valor_imovel_informado',p.valor_imovel_informado,'renda_total',(SELECT coalesce(sum(renda_comprometida),0) FROM Participa WHERE id_proposta=p.id),
 'analise',a.id,'resultado',a.resultado,'limite_aprovado',a.limite_aprovado,'taxa_mensal',a.taxa_mensal_aprovada,
 'prazo_meses',a.prazo_aprovado,'comprometimento_maximo',a.perc_comprometimento,
 'prestacao_estimada',CASE WHEN a.prazo_aprovado IS NULL OR a.prazo_aprovado<=0 OR a.taxa_mensal_aprovada IS NULL THEN NULL WHEN a.taxa_mensal_aprovada=0 THEN round(p.valor_solicitado::numeric/a.prazo_aprovado,2) WHEN :'sistema'='SAC' THEN round(p.valor_solicitado::numeric/a.prazo_aprovado+p.valor_solicitado::numeric*a.taxa_mensal_aprovada::numeric/100,2) ELSE round(p.valor_solicitado::numeric*(a.taxa_mensal_aprovada::numeric/100)/(1-power(1+a.taxa_mensal_aprovada::numeric/100,-a.prazo_aprovado)),2) END,
 'prestacao_maxima',(SELECT coalesce(sum(renda_comprometida),0) FROM Participa WHERE id_proposta=p.id)*a.perc_comprometimento/100,
 'avaliacao_contrato',(SELECT id_avaliacao FROM Contrato WHERE id_proposta=p.id),
 'avaliacoes',(SELECT coalesce(json_agg(json_build_object('id',v.id,'data',v.data,'valor',v.valor_avaliado,'resultado',v.resultado,'selecionada',EXISTS(SELECT 1 FROM Contrato c WHERE c.id_proposta=p.id AND c.id_avaliacao=v.id))),'[]') FROM Avaliacao v WHERE v.id_proposta=p.id)))
 FROM Proposta p LEFT JOIN LATERAL(SELECT * FROM Analise_de_credito WHERE id_proposta=p.id ORDER BY data DESC,id DESC LIMIT 1) a ON true
 WHERE p.id=:'proposta'::integer;`,
situacao:SALDOS_CTE+`
SELECT coalesce(json_agg(x ORDER BY numero),'[]') FROM (
 SELECT c.numero,c.situacao_formal,c.data_assinatura,
 EXISTS(SELECT 1 FROM Registro r WHERE r.numero_contrato=c.numero) registrado,
 CASE WHEN c.data_assinatura IS NULL OR c.data_assinatura>:'referencia'::date THEN 'EM_ELABORACAO'
 WHEN NOT EXISTS(SELECT 1 FROM Parcela p WHERE p.numero_contrato=c.numero AND (SELECT sc.saldo FROM saldos_calculados sc WHERE sc.numero_contrato=c.numero AND sc.numero=p.numero)>0) THEN 'QUITADO'
 WHEN EXISTS(SELECT 1 FROM Parcela p WHERE p.numero_contrato=c.numero AND p.data_vencimento<:'referencia'::date AND (SELECT sc.saldo FROM saldos_calculados sc WHERE sc.numero_contrato=c.numero AND sc.numero=p.numero)>0) THEN 'INADIMPLENTE'
 ELSE 'ATIVO' END situacao_financeira,
 (SELECT sum((SELECT sc.saldo FROM saldos_calculados sc WHERE sc.numero_contrato=c.numero AND sc.numero=p.numero)) FROM Parcela p WHERE p.numero_contrato=c.numero) saldo_total
 FROM Contrato c) x;`,
extrato:SALDOS_CTE+`
SELECT json_build_object('saldo_total',(SELECT sum((SELECT sc.saldo FROM saldos_calculados sc WHERE sc.numero_contrato=c.numero AND sc.numero=p.numero)) FROM Parcela p WHERE p.numero_contrato=c.numero),'contrato',to_jsonb(c),'analise',to_jsonb(a),'avaliacao',to_jsonb(v),
 'participantes',(SELECT coalesce(json_agg(json_build_object('cpf',trim(t.cpf_cliente),'nome',cl.nome,'papel',t.papel,'renda_comprometida',t.renda_comprometida)),'[]') FROM Participa t JOIN Cliente cl ON cl.cpf=t.cpf_cliente WHERE t.id_proposta=c.id_proposta),
 'parcelas',(SELECT coalesce(json_agg(json_build_object('numero',p.numero,'vencimento',p.data_vencimento,'valor_base',p.valor_base,'encargos',p.encargos,
 'saldo',(SELECT sc.saldo FROM saldos_calculados sc WHERE sc.numero_contrato=c.numero AND sc.numero=p.numero)) ORDER BY p.numero),'[]') FROM Parcela p WHERE p.numero_contrato=c.numero),
 'pagamentos',(SELECT coalesce(json_agg(row_to_json(g) ORDER BY g.data,g.id),'[]') FROM Pagamento g WHERE g.numero_contrato=c.numero AND g.data<=:'referencia'::date),
 'alocacoes',(SELECT coalesce(json_agg(row_to_json(d)),'[]') FROM Distribui_Se_Em d JOIN Pagamento g ON g.id=d.id_pagamento WHERE d.numero_contrato=c.numero AND g.data<=:'referencia'::date))
 FROM Contrato c JOIN Analise_de_credito a ON a.id=c.id_analise JOIN Avaliacao v ON v.id=c.id_avaliacao WHERE c.numero=:'contrato'::integer;`
};
