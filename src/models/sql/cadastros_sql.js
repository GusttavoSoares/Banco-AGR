// Consultas SQL completas e escritas à mão. Somente valores são parametrizados.
export const consultas = {
  "agencias": {
    listar: "SELECT COALESCE(json_agg(a ORDER BY a.codigo),'[]'::json) FROM Agencia a;",
    buscar: "SELECT row_to_json(a) FROM Agencia a WHERE a.codigo=:'codigo'::integer;",
    inserir: "INSERT INTO Agencia AS a (codigo,nome,endereco) VALUES (:'codigo'::integer,:'nome',:'endereco') RETURNING row_to_json(a);",
    atualizar: "UPDATE Agencia AS a SET nome=:'nome',endereco=:'endereco' WHERE a.codigo=:'codigo'::integer RETURNING row_to_json(a);",
    excluir: "DELETE FROM Agencia AS a WHERE a.codigo=:'codigo'::integer RETURNING row_to_json(a);",
  },
  "cartorios": {
    listar: "SELECT COALESCE(json_agg(a ORDER BY a.cns),'[]'::json) FROM Cartorio a;",
    buscar: "SELECT row_to_json(a) FROM Cartorio a WHERE a.CNS=:'cns';",
    inserir: "INSERT INTO Cartorio AS a (CNS,nome,municipio,endereco,uf) VALUES (:'cns',:'nome',:'municipio',:'endereco',:'uf') RETURNING row_to_json(a);",
    atualizar: "UPDATE Cartorio AS a SET nome=:'nome',municipio=:'municipio',endereco=:'endereco',uf=:'uf' WHERE a.CNS=:'cns' RETURNING row_to_json(a);",
    excluir: "DELETE FROM Cartorio AS a WHERE a.CNS=:'cns' RETURNING row_to_json(a);",
  },
  "clientes": {
    listar: "SELECT COALESCE(json_agg(a ORDER BY a.cpf),'[]'::json) FROM Cliente a;",
    buscar: "SELECT row_to_json(a) FROM Cliente a WHERE a.cpf=:'cpf';",
    inserir: "INSERT INTO Cliente AS a (cpf,email,nome,data_nascimento,profissao,renda_mensal,estado_civil,telefone,endereco,codigo_agencia) VALUES (:'cpf',:'email',:'nome',NULLIF(:'data_nascimento','')::date,:'profissao',:'renda_mensal'::double precision,:'estado_civil',NULLIF(:'telefone',''),:'endereco',NULLIF(:'codigo_agencia','')::integer) RETURNING row_to_json(a);",
    atualizar: "UPDATE Cliente AS a SET email=:'email',nome=:'nome',data_nascimento=NULLIF(:'data_nascimento','')::date,profissao=:'profissao',renda_mensal=:'renda_mensal'::double precision,estado_civil=:'estado_civil',telefone=NULLIF(:'telefone',''),endereco=:'endereco',codigo_agencia=NULLIF(:'codigo_agencia','')::integer WHERE a.cpf=:'cpf' RETURNING row_to_json(a);",
    excluir: "DELETE FROM Cliente AS a WHERE a.cpf=:'cpf' RETURNING row_to_json(a);",
  },
  "funcionarios": {
    listar: "SELECT COALESCE(json_agg(a ORDER BY a.matricula),'[]'::json) FROM Funcionario a;",
    buscar: "SELECT row_to_json(a) FROM Funcionario a WHERE a.matricula=:'matricula'::integer;",
    inserir: "INSERT INTO Funcionario AS a (matricula,cpf,nome,cargo,email_institucional,codigo_agencia) VALUES (:'matricula'::integer,:'cpf',:'nome',:'cargo',:'email_institucional',NULLIF(:'codigo_agencia','')::integer) RETURNING row_to_json(a);",
    atualizar: "UPDATE Funcionario AS a SET cpf=:'cpf',nome=:'nome',cargo=:'cargo',email_institucional=:'email_institucional',codigo_agencia=NULLIF(:'codigo_agencia','')::integer WHERE a.matricula=:'matricula'::integer RETURNING row_to_json(a);",
    excluir: "DELETE FROM Funcionario AS a WHERE a.matricula=:'matricula'::integer RETURNING row_to_json(a);",
  },
  "imoveis": {
    listar: "SELECT coalesce(json_agg(x ORDER BY id),'[]') FROM Imovel x;",
    buscar: "SELECT row_to_json(x) FROM Imovel x WHERE id=:'id'::integer;",
    inserir: "SELECT agr_imovel(:'dados'::jsonb);",
    atualizar: "SELECT agr_imovel(:'dados'::jsonb);",
    excluir: "DELETE FROM Imovel x WHERE id=:'id'::integer RETURNING row_to_json(x);",
  },
  "casas": {
    listar: "SELECT coalesce(json_agg(x),'[]') FROM Casa x;",
    buscar: "SELECT row_to_json(x) FROM Casa x WHERE id_imovel=:'id_imovel'::integer;",
  },
  "apartamentos": {
    listar: "SELECT coalesce(json_agg(x),'[]') FROM Apartamento x;",
    buscar: "SELECT row_to_json(x) FROM Apartamento x WHERE id_imovel=:'id_imovel'::integer;",
  },
  "propostas": {
    listar: "SELECT coalesce(json_agg(x ORDER BY id),'[]') FROM Proposta x;",
    buscar: "SELECT row_to_json(x) FROM Proposta x WHERE id=:'id'::integer;",
    inserir: "SELECT agr_proposta(:'dados'::jsonb);",
    atualizar: "SELECT agr_proposta(:'dados'::jsonb);",
    excluir: "WITH d AS (DELETE FROM Participa WHERE id_proposta=:'id'::integer) DELETE FROM Proposta x WHERE id=:'id'::integer RETURNING row_to_json(x);",
  },
  "analises": {
    listar: "SELECT coalesce(json_agg(x ORDER BY data,id),'[]') FROM Analise_de_credito x;",
    buscar: "SELECT row_to_json(x) FROM Analise_de_credito x WHERE id=:'id'::integer;",
    inserir: "INSERT INTO Analise_de_credito(id,data,prazo_validade,resultado,parecer,limite_aprovado,taxa_mensal_aprovada,prazo_aprovado,perc_comprometimento,id_proposta,matricula_funcionario) VALUES(:'id'::integer,:'data'::date,:'prazo_validade'::date,nullif(:'resultado','')::boolean,nullif(:'parecer',''),nullif(:'limite_aprovado','')::numeric,nullif(:'taxa_mensal_aprovada','')::float,nullif(:'prazo_aprovado','')::integer,nullif(:'perc_comprometimento','')::float,:'id_proposta'::integer,:'matricula_funcionario'::integer) RETURNING row_to_json(Analise_de_credito);",
  },
  "avaliacoes": {
    listar: "SELECT coalesce(json_agg(x ORDER BY data,id),'[]') FROM Avaliacao x;",
    buscar: "SELECT row_to_json(x) FROM Avaliacao x WHERE id=:'id'::integer;",
    inserir: "INSERT INTO Avaliacao(id,data,prazo_validade,valor_avaliado,parecer_tecnico,resultado,id_proposta,matricula_funcionario,parecer) VALUES(:'id'::integer,:'data'::date,:'prazo_validade'::date,:'valor_avaliado'::numeric,:'parecer_tecnico'::boolean,:'resultado',:'id_proposta'::integer,:'matricula_funcionario'::integer,:'parecer') RETURNING row_to_json(Avaliacao);",
  },
  "contratos": {
    listar: "SELECT coalesce(json_agg(x ORDER BY numero),'[]') FROM Contrato x;",
    buscar: "SELECT row_to_json(x) FROM Contrato x WHERE numero=:'numero'::integer;",
    inserir: "SELECT agr_contrato(:'dados'::jsonb);",
    atualizar: "UPDATE Contrato x SET situacao_formal=:'situacao_formal',data_assinatura=nullif(:'data_assinatura','')::date,matricula_funcionario=:'matricula_funcionario'::integer WHERE numero=:'numero'::integer RETURNING row_to_json(x);",
  },
  "registros": {
    listar: "SELECT coalesce(json_agg(x ORDER BY id),'[]') FROM Registro x;",
    buscar: "SELECT row_to_json(x) FROM Registro x WHERE id=:'id'::integer;",
    inserir: "INSERT INTO Registro(id,numero_registro,protocolo,data,cns_cartorio,numero_contrato) VALUES(:'id'::integer,:'numero_registro'::integer,:'protocolo',:'data'::date,:'cns_cartorio',:'numero_contrato'::integer) RETURNING row_to_json(Registro);",
    atualizar: "UPDATE Registro x SET numero_registro=:'numero_registro'::integer,protocolo=:'protocolo',data=:'data'::date,cns_cartorio=:'cns_cartorio',numero_contrato=:'numero_contrato'::integer WHERE id=:'id'::integer RETURNING row_to_json(x);",
    excluir: "DELETE FROM Registro x WHERE id=:'id'::integer RETURNING row_to_json(x);",
  },
  "parcelas": {
    listar: "SELECT coalesce(json_agg(x ORDER BY numero_contrato,numero),'[]') FROM Parcela x;",
    buscar: "SELECT row_to_json(x) FROM Parcela x WHERE numero_contrato=:'numero_contrato'::integer AND numero=:'numero'::integer;",
    atualizar: "UPDATE Parcela x SET encargos=:'encargos'::numeric WHERE numero_contrato=:'numero_contrato'::integer AND numero=:'numero'::integer RETURNING row_to_json(x);",
  },
  "pagamentos": {
    listar: "SELECT coalesce(json_agg(x ORDER BY id),'[]') FROM Pagamento x;",
    buscar: "SELECT row_to_json(x) FROM Pagamento x WHERE id=:'id'::integer;",
    inserir: "SELECT agr_pagamento(:'dados'::jsonb);",
  },
  "distribuicoes": {
    listar: "SELECT coalesce(json_agg(x),'[]') FROM Distribui_Se_Em x;",
    buscar: "SELECT row_to_json(x) FROM Distribui_Se_Em x WHERE id_pagamento=:'id_pagamento'::integer AND numero_contrato=:'numero_contrato'::integer AND numero_parcela=:'numero_parcela'::integer;",
  },
  "participantes": {
    listar: "SELECT coalesce(json_agg(x),'[]') FROM Participa x;",
    buscar: "SELECT row_to_json(x) FROM Participa x WHERE id_proposta=:'id_proposta'::integer AND cpf_cliente=:'cpf_cliente';",
  },
};
