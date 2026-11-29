export const SAUDE = `
WITH tabelas(nome) AS (VALUES
 ('agencia'),('cartorio'),('cliente'),('funcionario'),('imovel'),('casa'),('apartamento'),
 ('proposta'),('participa'),('analise_de_credito'),('avaliacao'),('contrato'),('registro'),('parcela'),('pagamento'),('distribui_se_em')
), colunas(tabela,nome) AS (VALUES
 ('imovel','id'),('casa','id_imovel'),('apartamento','id_imovel'),('proposta','id_imovel'),
 ('analise_de_credito','id_proposta'),('analise_de_credito','parecer'),('avaliacao','parecer'),
 ('contrato','id_proposta'),('contrato','id_analise'),('contrato','id_avaliacao'),('registro','id'),
 ('registro','protocolo'),('registro','numero_contrato'),('pagamento','referencia_bancaria'),('distribui_se_em','numero_contrato')
), funcoes(nome) AS (VALUES
 ('agr_imovel'),('agr_proposta'),('agr_contrato'),('agr_pagamento'),('agr_saldo'),('agr_validar_tudo'),('agr_cronograma'),('agr_prestacao'),
 ('agr_serializar'),('agr_validar_deferido'),('agr_historico'),('agr_bloquear_assinados'),('agr_proteger_condicoes'),('agr_proteger_parcela')
), pendencias AS (
 SELECT 'Tabela ausente: '||nome aviso FROM tabelas t WHERE NOT EXISTS(
 SELECT 1 FROM information_schema.tables x WHERE x.table_schema=current_schema() AND x.table_name=t.nome)
 UNION ALL
 SELECT 'Campo ausente: '||tabela||'.'||nome FROM colunas c WHERE NOT EXISTS(
 SELECT 1 FROM information_schema.columns x WHERE x.table_schema=current_schema() AND x.table_name=c.tabela AND x.column_name=c.nome)
 UNION ALL
 SELECT 'Função ausente: '||nome FROM funcoes f WHERE NOT EXISTS(
 SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname=current_schema() AND p.proname=f.nome)
 UNION ALL
 SELECT 'Prazo precisa ser INTEGER: '||table_name||'.'||column_name FROM information_schema.columns
 WHERE table_schema=current_schema() AND ((table_name='proposta' AND column_name='prazo_desejado')
 OR (table_name='analise_de_credito' AND column_name='prazo_aprovado')) AND data_type<>'integer'
)
SELECT json_build_object('ok',true,'banco',current_database(),'schema',current_schema(),
 'modelo_pronto',NOT EXISTS(SELECT 1 FROM pendencias),'pendencias',(SELECT coalesce(json_agg(aviso),'[]') FROM pendencias));
`;

export const CARREGAR = "SELECT json_build_object('agencias',(SELECT coalesce(json_agg(x ORDER BY codigo),'[]') FROM Agencia x),'cartorios',(SELECT coalesce(json_agg(x ORDER BY cns),'[]') FROM Cartorio x),'clientes',(SELECT coalesce(json_agg(x ORDER BY cpf),'[]') FROM Cliente x),'funcionarios',(SELECT coalesce(json_agg(x ORDER BY matricula),'[]') FROM Funcionario x),'imoveis',(SELECT coalesce(json_agg(x ORDER BY id),'[]') FROM (SELECT i.*,CASE WHEN h.id_imovel IS NOT NULL THEN 'CASA' ELSE 'APARTAMENTO' END tipo,h.area_terreno,h.qtd_pavimento,h.possui_quintal,a.numero_unidade,a.andar,a.nome_condominio,a.valor_condominio,a.qtd_vagas FROM Imovel i LEFT JOIN Casa h ON h.id_imovel=i.id LEFT JOIN Apartamento a ON a.id_imovel=i.id) x),'casas',(SELECT coalesce(json_agg(x ORDER BY id_imovel),'[]') FROM Casa x),'apartamentos',(SELECT coalesce(json_agg(x ORDER BY id_imovel),'[]') FROM Apartamento x),'propostas',(SELECT coalesce(json_agg(x ORDER BY id),'[]') FROM (SELECT p.*,(SELECT coalesce(json_agg(json_build_object('cpf_cliente',trim(t.cpf_cliente),'papel',t.papel,'renda_comprometida',t.renda_comprometida) ORDER BY t.cpf_cliente),'[]') FROM Participa t WHERE t.id_proposta=p.id) participantes FROM Proposta p) x),'participantes',(SELECT coalesce(json_agg(x ORDER BY id_proposta,cpf_cliente),'[]') FROM Participa x),'analises',(SELECT coalesce(json_agg(x ORDER BY data,id),'[]') FROM Analise_de_credito x),'avaliacoes',(SELECT coalesce(json_agg(x ORDER BY data,id),'[]') FROM Avaliacao x),'contratos',(SELECT coalesce(json_agg(x ORDER BY numero),'[]') FROM Contrato x),'registros',(SELECT coalesce(json_agg(x ORDER BY id),'[]') FROM Registro x),'parcelas',(SELECT coalesce(json_agg(x ORDER BY numero_contrato,numero),'[]') FROM Parcela x),'pagamentos',(SELECT coalesce(json_agg(x ORDER BY id),'[]') FROM (SELECT g.*,(SELECT coalesce(json_agg(json_build_object('numero_parcela',d.numero_parcela,'valor_alocado',d.valor_alocado) ORDER BY numero_parcela),'[]') FROM Distribui_Se_Em d WHERE d.id_pagamento=g.id) alocacoes FROM Pagamento g) x),'distribuicoes',(SELECT coalesce(json_agg(x ORDER BY id_pagamento,numero_parcela),'[]') FROM Distribui_Se_Em x));";

// Indicadores de leitura: não cria ou altera objetos do banco.
export const PAINEL = `
WITH calendario AS (
 SELECT (CURRENT_TIMESTAMP AT TIME ZONE 'America/Sao_Paulo')::date hoje
)
SELECT json_build_object(
 'data_referencia',cal.hoje,
 'producao_dia',coalesce((SELECT sum(c.valor_contratado) FROM Contrato c WHERE c.data_assinatura=cal.hoje),0),
 'propostas_aprovadas',coalesce((SELECT sum(p.valor_solicitado) FROM Proposta p WHERE p.situacao='APROVADA'),0),
 'maior_financiamento_dia',coalesce((SELECT max(c.valor_contratado) FROM Contrato c WHERE c.data_assinatura=cal.hoje),0),
 'producao_mes',coalesce((SELECT sum(c.valor_contratado) FROM Contrato c
 WHERE c.data_assinatura BETWEEN date_trunc('month',cal.hoje)::date AND cal.hoje),0)
) FROM calendario cal;
`;
