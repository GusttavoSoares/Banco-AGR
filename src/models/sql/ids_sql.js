// IDs gerados no backend, sem criar sequences ou alterar tabelas.
// A trava é a mesma usada pelas gravações existentes do modelo.
export const TRAVAR_ID = 'SELECT pg_advisory_xact_lock(20261129);\n';
export const idsSQL={
 agencias:"SELECT coalesce(max(codigo),0)+1 AS codigo FROM Agencia \\gset\nSELECT jsonb_set(:'dados'::jsonb,'{codigo}',to_jsonb(:'codigo'::integer))::text AS dados \\gset\n",
 funcionarios:"SELECT coalesce(max(matricula),0)+1 AS matricula FROM Funcionario \\gset\nSELECT jsonb_set(:'dados'::jsonb,'{matricula}',to_jsonb(:'matricula'::integer))::text AS dados \\gset\n",
 imoveis:"SELECT coalesce(max(id),0)+1 AS id FROM Imovel \\gset\nSELECT jsonb_set(:'dados'::jsonb,'{id}',to_jsonb(:'id'::integer))::text AS dados \\gset\n",
 propostas:"SELECT coalesce(max(id),0)+1 AS id FROM Proposta \\gset\nSELECT jsonb_set(:'dados'::jsonb,'{id}',to_jsonb(:'id'::integer))::text AS dados \\gset\n",
 analises:"SELECT coalesce(max(id),0)+1 AS id FROM Analise_de_credito \\gset\nSELECT jsonb_set(:'dados'::jsonb,'{id}',to_jsonb(:'id'::integer))::text AS dados \\gset\n",
 avaliacoes:"SELECT coalesce(max(id),0)+1 AS id FROM Avaliacao \\gset\nSELECT jsonb_set(:'dados'::jsonb,'{id}',to_jsonb(:'id'::integer))::text AS dados \\gset\n",
 contratos:"SELECT coalesce(max(numero),0)+1 AS numero FROM Contrato \\gset\nSELECT jsonb_set(:'dados'::jsonb,'{numero}',to_jsonb(:'numero'::integer))::text AS dados \\gset\n",
 registros:"SELECT coalesce(max(id),0)+1 AS id FROM Registro \\gset\nSELECT jsonb_set(:'dados'::jsonb,'{id}',to_jsonb(:'id'::integer))::text AS dados \\gset\n",
 pagamentos:"SELECT coalesce(max(id),0)+1 AS id FROM Pagamento \\gset\nSELECT jsonb_set(:'dados'::jsonb,'{id}',to_jsonb(:'id'::integer))::text AS dados \\gset\n"
};
