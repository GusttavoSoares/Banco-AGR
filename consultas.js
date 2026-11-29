export const SAUDE = `
  SELECT json_build_object(
    'ok', true,
    'banco', current_database()
  );
`;

export const CARREGAR = `
SELECT json_build_object(
  'agencias', (
    SELECT COALESCE(json_agg(a ORDER BY a.codigo), '[]'::json)
    FROM Agencia a
  ),
  'cartorios', (
    SELECT COALESCE(json_agg(a ORDER BY a.cns), '[]'::json)
    FROM Cartorio a
  ),
  'registros', (
    SELECT COALESCE(json_agg(a ORDER BY a.numero_registro), '[]'::json)
    FROM Registro a
  ),
  'imoveis', (
    SELECT COALESCE(json_agg(a ORDER BY a.matricula), '[]'::json)
    FROM Imovel a
  ),
  'casas', (
    SELECT COALESCE(json_agg(a ORDER BY a.matricula), '[]'::json)
    FROM Casa a
  ),
  'apartamentos', (
    SELECT COALESCE(json_agg(a ORDER BY a.matricula), '[]'::json)
    FROM Apartamento a
  ),
  'funcionarios', (
    SELECT COALESCE(json_agg(a ORDER BY a.matricula), '[]'::json)
    FROM Funcionario a
  ),
  'clientes', (
    SELECT COALESCE(json_agg(a ORDER BY a.cpf), '[]'::json)
    FROM Cliente a
  ),
  'contratos', (
    SELECT COALESCE(json_agg(a ORDER BY a.numero), '[]'::json)
    FROM Contrato a
  ),
  'propostas', (
    SELECT COALESCE(json_agg(a ORDER BY a.id), '[]'::json)
    FROM Proposta a
  ),
  'avaliacoes', (
    SELECT COALESCE(json_agg(a ORDER BY a.id), '[]'::json)
    FROM Avaliacao a
  ),
  'analises', (
    SELECT COALESCE(json_agg(a ORDER BY a.id), '[]'::json)
    FROM Analise_de_credito a
  ),
  'parcelas', (
    SELECT COALESCE(json_agg(a ORDER BY a.numero), '[]'::json)
    FROM Parcela a
  ),
  'pagamentos', (
    SELECT COALESCE(json_agg(a ORDER BY a.id), '[]'::json)
    FROM Pagamento a
  ),
  'distribuicoes', (
    SELECT COALESCE(
      json_agg(a ORDER BY a.id_pagamento, a.numero_parcela),
      '[]'::json
    )
    FROM Distribui_Se_Em a
  )
);
`;

export const consultas = {
  agencias: {
    listar: `
      SELECT COALESCE(json_agg(a ORDER BY a.codigo), '[]'::json)
      FROM Agencia a;
    `,

    buscar: `
      SELECT row_to_json(a)
      FROM Agencia a
      WHERE a.codigo = :'codigo'::integer;
    `,

    inserir: `
      INSERT INTO Agencia AS a (codigo, nome, endereco)
      VALUES (:'codigo'::integer, :'nome', :'endereco')
      RETURNING row_to_json(a);
    `,

    atualizar: `
      UPDATE Agencia AS a
      SET nome = :'nome',
          endereco = :'endereco'
      WHERE a.codigo = :'codigo'::integer
      RETURNING row_to_json(a);
    `,

    excluir: `
      DELETE FROM Agencia AS a
      WHERE a.codigo = :'codigo'::integer
      RETURNING row_to_json(a);
    `
  },

  cartorios: {
    listar: `
      SELECT COALESCE(json_agg(a ORDER BY a.cns), '[]'::json)
      FROM Cartorio a;
    `,

    buscar: `
      SELECT row_to_json(a)
      FROM Cartorio a
      WHERE a.CNS = :'cns';
    `,

    inserir: `
      INSERT INTO Cartorio AS a (
        CNS, nome, municipio, endereco, uf
      )
      VALUES (
        :'cns', :'nome', :'municipio', :'endereco', :'uf'
      )
      RETURNING row_to_json(a);
    `,

    atualizar: `
      UPDATE Cartorio AS a
      SET nome = :'nome',
          municipio = :'municipio',
          endereco = :'endereco',
          uf = :'uf'
      WHERE a.CNS = :'cns'
      RETURNING row_to_json(a);
    `,

    excluir: `
      DELETE FROM Cartorio AS a
      WHERE a.CNS = :'cns'
      RETURNING row_to_json(a);
    `
  },

  registros: {
    listar: `
      SELECT COALESCE(
        json_agg(a ORDER BY a.numero_registro),
        '[]'::json
      )
      FROM Registro a;
    `,

    buscar: `
      SELECT row_to_json(a)
      FROM Registro a
      WHERE a.numero_registro = :'numero_registro'::integer;
    `,

    inserir: `
      INSERT INTO Registro AS a (
        numero_registro, data, cns_cartorio
      )
      VALUES (
        :'numero_registro'::integer,
        NULLIF(:'data', '')::date,
        NULLIF(:'cns_cartorio', '')
      )
      RETURNING row_to_json(a);
    `,

    atualizar: `
      UPDATE Registro AS a
      SET data = NULLIF(:'data', '')::date,
          cns_cartorio = NULLIF(:'cns_cartorio', '')
      WHERE a.numero_registro = :'numero_registro'::integer
      RETURNING row_to_json(a);
    `,

    excluir: `
      DELETE FROM Registro AS a
      WHERE a.numero_registro = :'numero_registro'::integer
      RETURNING row_to_json(a);
    `
  },

  imoveis: {
    listar: `
      SELECT COALESCE(
        json_agg(a ORDER BY a.matricula),
        '[]'::json
      )
      FROM Imovel a;
    `,

    buscar: `
      SELECT row_to_json(a)
      FROM Imovel a
      WHERE a.matricula = :'matricula'::integer;
    `,

    inserir: `
      INSERT INTO Imovel AS a (
        matricula, endereco, area_construida,
        condicao, habitabilidade, cns_cartorio
      )
      VALUES (
        :'matricula'::integer,
        :'endereco',
        NULLIF(:'area_construida', '')::double precision,
        :'condicao',
        :'habitabilidade'::boolean,
        NULLIF(:'cns_cartorio', '')
      )
      RETURNING row_to_json(a);
    `,

    atualizar: `
      UPDATE Imovel AS a
      SET endereco = :'endereco',
          area_construida =
            NULLIF(:'area_construida', '')::double precision,
          condicao = :'condicao',
          habitabilidade = :'habitabilidade'::boolean,
          cns_cartorio = NULLIF(:'cns_cartorio', '')
      WHERE a.matricula = :'matricula'::integer
      RETURNING row_to_json(a);
    `,

    excluir: `
      DELETE FROM Imovel AS a
      WHERE a.matricula = :'matricula'::integer
      RETURNING row_to_json(a);
    `
  },

  casas: {
    listar: `
      SELECT COALESCE(
        json_agg(a ORDER BY a.matricula),
        '[]'::json
      )
      FROM Casa a;
    `,

    buscar: `
      SELECT row_to_json(a)
      FROM Casa a
      WHERE a.matricula = :'matricula'::integer;
    `,

    inserir: `
      INSERT INTO Casa AS a (
        matricula, area_terreno, qtd_pavimento, possui_quintal
      )
      VALUES (
        :'matricula'::integer,
        :'area_terreno'::double precision,
        :'qtd_pavimento'::integer,
        :'possui_quintal'::boolean
      )
      RETURNING row_to_json(a);
    `,

    atualizar: `
      UPDATE Casa AS a
      SET area_terreno = :'area_terreno'::double precision,
          qtd_pavimento = :'qtd_pavimento'::integer,
          possui_quintal = :'possui_quintal'::boolean
      WHERE a.matricula = :'matricula'::integer
      RETURNING row_to_json(a);
    `,

    excluir: `
      DELETE FROM Casa AS a
      WHERE a.matricula = :'matricula'::integer
      RETURNING row_to_json(a);
    `
  },

  apartamentos: {
    listar: `
      SELECT COALESCE(
        json_agg(a ORDER BY a.matricula),
        '[]'::json
      )
      FROM Apartamento a;
    `,

    buscar: `
      SELECT row_to_json(a)
      FROM Apartamento a
      WHERE a.matricula = :'matricula'::integer;
    `,

    inserir: `
      INSERT INTO Apartamento AS a (
        matricula, numero_unidade, andar,
        nome_condominio, valor_condominio, qtd_vagas
      )
      VALUES (
        :'matricula'::integer,
        :'numero_unidade'::integer,
        :'andar'::integer,
        :'nome_condominio',
        :'valor_condominio'::double precision,
        :'qtd_vagas'::integer
      )
      RETURNING row_to_json(a);
    `,

    atualizar: `
      UPDATE Apartamento AS a
      SET numero_unidade = :'numero_unidade'::integer,
          andar = :'andar'::integer,
          nome_condominio = :'nome_condominio',
          valor_condominio =
            :'valor_condominio'::double precision,
          qtd_vagas = :'qtd_vagas'::integer
      WHERE a.matricula = :'matricula'::integer
      RETURNING row_to_json(a);
    `,

    excluir: `
      DELETE FROM Apartamento AS a
      WHERE a.matricula = :'matricula'::integer
      RETURNING row_to_json(a);
    `
  },

  funcionarios: {
    listar: `
      SELECT COALESCE(
        json_agg(a ORDER BY a.matricula),
        '[]'::json
      )
      FROM Funcionario a;
    `,

    buscar: `
      SELECT row_to_json(a)
      FROM Funcionario a
      WHERE a.matricula = :'matricula'::integer;
    `,

    inserir: `
      INSERT INTO Funcionario AS a (
        matricula, cpf, nome, cargo,
        email_institucional, codigo_agencia
      )
      VALUES (
        :'matricula'::integer,
        :'cpf',
        :'nome',
        :'cargo',
        :'email_institucional',
        NULLIF(:'codigo_agencia', '')::integer
      )
      RETURNING row_to_json(a);
    `,

    atualizar: `
      UPDATE Funcionario AS a
      SET cpf = :'cpf',
          nome = :'nome',
          cargo = :'cargo',
          email_institucional = :'email_institucional',
          codigo_agencia =
            NULLIF(:'codigo_agencia', '')::integer
      WHERE a.matricula = :'matricula'::integer
      RETURNING row_to_json(a);
    `,

    excluir: `
      DELETE FROM Funcionario AS a
      WHERE a.matricula = :'matricula'::integer
      RETURNING row_to_json(a);
    `
  },

  clientes: {
    listar: `
      SELECT COALESCE(
        json_agg(a ORDER BY a.cpf),
        '[]'::json
      )
      FROM Cliente a;
    `,

    buscar: `
      SELECT row_to_json(a)
      FROM Cliente a
      WHERE a.cpf = :'cpf';
    `,

    inserir: `
      INSERT INTO Cliente AS a (
        cpf, email, nome, data_nascimento, profissao,
        renda_mensal, estado_civil, telefone,
        endereco, codigo_agencia
      )
      VALUES (
        :'cpf',
        :'email',
        :'nome',
        NULLIF(:'data_nascimento', '')::date,
        :'profissao',
        :'renda_mensal'::double precision,
        :'estado_civil',
        NULLIF(:'telefone', ''),
        :'endereco',
        NULLIF(:'codigo_agencia', '')::integer
      )
      RETURNING row_to_json(a);
    `,

    atualizar: `
      UPDATE Cliente AS a
      SET email = :'email',
          nome = :'nome',
          data_nascimento =
            NULLIF(:'data_nascimento', '')::date,
          profissao = :'profissao',
          renda_mensal = :'renda_mensal'::double precision,
          estado_civil = :'estado_civil',
          telefone = NULLIF(:'telefone', ''),
          endereco = :'endereco',
          codigo_agencia =
            NULLIF(:'codigo_agencia', '')::integer
      WHERE a.cpf = :'cpf'
      RETURNING row_to_json(a);
    `,

    excluir: `
      DELETE FROM Cliente AS a
      WHERE a.cpf = :'cpf'
      RETURNING row_to_json(a);
    `
  },

  contratos: {
    listar: `
      SELECT COALESCE(
        json_agg(a ORDER BY a.numero),
        '[]'::json
      )
      FROM Contrato a;
    `,

    buscar: `
      SELECT row_to_json(a)
      FROM Contrato a
      WHERE a.numero = :'numero'::integer;
    `,

    inserir: `
      INSERT INTO Contrato AS a (
        numero, situacao_formal, taxa_mora_diaria,
        perc_multa, data_assinatura, qtd_parcelas,
        valor_contratado, sistema_mortizacao,
        taxa_juros_anual, numero_registro,
        matricula_funcionario
      )
      VALUES (
        :'numero'::integer,
        :'situacao_formal',
        :'taxa_mora_diaria'::double precision,
        :'perc_multa'::double precision,
        :'data_assinatura'::date,
        :'qtd_parcelas'::integer,
        :'valor_contratado'::double precision,
        :'sistema_mortizacao',
        :'taxa_juros_anual'::double precision,
        :'numero_registro'::integer,
        :'matricula_funcionario'::integer
      )
      RETURNING row_to_json(a);
    `,

    atualizar: `
      UPDATE Contrato AS a
      SET situacao_formal = :'situacao_formal',
          taxa_mora_diaria =
            :'taxa_mora_diaria'::double precision,
          perc_multa = :'perc_multa'::double precision,
          data_assinatura = :'data_assinatura'::date,
          qtd_parcelas = :'qtd_parcelas'::integer,
          valor_contratado =
            :'valor_contratado'::double precision,
          sistema_mortizacao = :'sistema_mortizacao',
          taxa_juros_anual =
            :'taxa_juros_anual'::double precision,
          numero_registro = :'numero_registro'::integer,
          matricula_funcionario =
            :'matricula_funcionario'::integer
      WHERE a.numero = :'numero'::integer
      RETURNING row_to_json(a);
    `,

    excluir: `
      DELETE FROM Contrato AS a
      WHERE a.numero = :'numero'::integer
      RETURNING row_to_json(a);
    `
  },

  propostas: {
    listar: `
      SELECT COALESCE(
        json_agg(a ORDER BY a.id),
        '[]'::json
      )
      FROM Proposta a;
    `,

    buscar: `
      SELECT row_to_json(a)
      FROM Proposta a
      WHERE a.id = :'id'::integer;
    `,

    inserir: `
      INSERT INTO Proposta AS a (
        id, data_abertura, valor_solicitado,
        valor_imovel_informado, prazo_desejado,
        situacao, numero_contrato, cpf_cliente,
        matricula_imovel, agencia_codigo
      )
      VALUES (
        :'id'::integer,
        NULLIF(:'data_abertura', '')::date,
        NULLIF(:'valor_solicitado', '')::double precision,
        NULLIF(:'valor_imovel_informado', '')::double precision,
        NULLIF(:'prazo_desejado', '')::date,
        NULLIF(:'situacao', ''),
        NULLIF(:'numero_contrato', '')::integer,
        NULLIF(:'cpf_cliente', ''),
        NULLIF(:'matricula_imovel', '')::integer,
        NULLIF(:'agencia_codigo', '')::integer
      )
      RETURNING row_to_json(a);
    `,

    atualizar: `
      UPDATE Proposta AS a
      SET data_abertura =
            NULLIF(:'data_abertura', '')::date,
          valor_solicitado =
            NULLIF(:'valor_solicitado', '')::double precision,
          valor_imovel_informado =
            NULLIF(:'valor_imovel_informado', '')::double precision,
          prazo_desejado =
            NULLIF(:'prazo_desejado', '')::date,
          situacao = NULLIF(:'situacao', ''),
          numero_contrato =
            NULLIF(:'numero_contrato', '')::integer,
          cpf_cliente = NULLIF(:'cpf_cliente', ''),
          matricula_imovel =
            NULLIF(:'matricula_imovel', '')::integer,
          agencia_codigo =
            NULLIF(:'agencia_codigo', '')::integer
      WHERE a.id = :'id'::integer
      RETURNING row_to_json(a);
    `,

    excluir: `
      DELETE FROM Proposta AS a
      WHERE a.id = :'id'::integer
      RETURNING row_to_json(a);
    `
  },

  avaliacoes: {
    listar: `
      SELECT COALESCE(
        json_agg(a ORDER BY a.id),
        '[]'::json
      )
      FROM Avaliacao a;
    `,

    buscar: `
      SELECT row_to_json(a)
      FROM Avaliacao a
      WHERE a.id = :'id'::integer;
    `,

    inserir: `
      INSERT INTO Avaliacao AS a (
        id, data, prazo_validade, valor_avaliado,
        parecer_tecnico, resultado, id_proposta,
        matricula_funcionario
      )
      VALUES (
        :'id'::integer,
        :'data'::date,
        NULLIF(:'prazo_validade', ''),
        NULLIF(:'valor_avaliado', '')::double precision,
        :'parecer_tecnico'::boolean,
        NULLIF(:'resultado', ''),
        :'id_proposta'::integer,
        :'matricula_funcionario'::integer
      )
      RETURNING row_to_json(a);
    `,

    atualizar: `
      UPDATE Avaliacao AS a
      SET data = :'data'::date,
          prazo_validade = NULLIF(:'prazo_validade', ''),
          valor_avaliado =
            NULLIF(:'valor_avaliado', '')::double precision,
          parecer_tecnico = :'parecer_tecnico'::boolean,
          resultado = NULLIF(:'resultado', ''),
          id_proposta = :'id_proposta'::integer,
          matricula_funcionario =
            :'matricula_funcionario'::integer
      WHERE a.id = :'id'::integer
      RETURNING row_to_json(a);
    `,

    excluir: `
      DELETE FROM Avaliacao AS a
      WHERE a.id = :'id'::integer
      RETURNING row_to_json(a);
    `
  },

  analises: {
    listar: `
      SELECT COALESCE(
        json_agg(a ORDER BY a.id),
        '[]'::json
      )
      FROM Analise_de_credito a;
    `,

    buscar: `
      SELECT row_to_json(a)
      FROM Analise_de_credito a
      WHERE a.id = :'id'::integer;
    `,

    inserir: `
      INSERT INTO Analise_de_credito AS a (
        id, limite_aprovado, data,
        taxa_mensal_aprovada, prazo_aprovado,
        prazo_validade, perc_comprometimento,
        resultado, numero_contrato, id_avaliacao,
        matricula_funcionario
      )
      VALUES (
        :'id'::integer,
        NULLIF(:'limite_aprovado', '')::double precision,
        NULLIF(:'data', '')::date,
        NULLIF(:'taxa_mensal_aprovada', '')::double precision,
        NULLIF(:'prazo_aprovado', '')::date,
        NULLIF(:'prazo_validade', '')::date,
        NULLIF(:'perc_comprometimento', '')::double precision,
        NULLIF(:'resultado', '')::boolean,
        :'numero_contrato'::integer,
        :'id_avaliacao'::integer,
        :'matricula_funcionario'::integer
      )
      RETURNING row_to_json(a);
    `,

    atualizar: `
      UPDATE Analise_de_credito AS a
      SET limite_aprovado =
            NULLIF(:'limite_aprovado', '')::double precision,
          data = NULLIF(:'data', '')::date,
          taxa_mensal_aprovada =
            NULLIF(:'taxa_mensal_aprovada', '')::double precision,
          prazo_aprovado =
            NULLIF(:'prazo_aprovado', '')::date,
          prazo_validade =
            NULLIF(:'prazo_validade', '')::date,
          perc_comprometimento =
            NULLIF(:'perc_comprometimento', '')::double precision,
          resultado = NULLIF(:'resultado', '')::boolean,
          numero_contrato = :'numero_contrato'::integer,
          id_avaliacao = :'id_avaliacao'::integer,
          matricula_funcionario =
            :'matricula_funcionario'::integer
      WHERE a.id = :'id'::integer
      RETURNING row_to_json(a);
    `,

    excluir: `
      DELETE FROM Analise_de_credito AS a
      WHERE a.id = :'id'::integer
      RETURNING row_to_json(a);
    `
  },

  parcelas: {
    listar: `
      SELECT COALESCE(
        json_agg(a ORDER BY a.numero),
        '[]'::json
      )
      FROM Parcela a;
    `,

    buscar: `
      SELECT row_to_json(a)
      FROM Parcela a
      WHERE a.numero = :'numero'::integer;
    `,

    inserir: `
      INSERT INTO Parcela AS a (
        numero, data_vencimento,
        valor_base, encargos, numero_contrato
      )
      VALUES (
        :'numero'::integer,
        :'data_vencimento'::date,
        :'valor_base'::double precision,
        :'encargos'::double precision,
        :'numero_contrato'::integer
      )
      RETURNING row_to_json(a);
    `,

    atualizar: `
      UPDATE Parcela AS a
      SET data_vencimento = :'data_vencimento'::date,
          valor_base = :'valor_base'::double precision,
          encargos = :'encargos'::double precision,
          numero_contrato = :'numero_contrato'::integer
      WHERE a.numero = :'numero'::integer
      RETURNING row_to_json(a);
    `,

    excluir: `
      DELETE FROM Parcela AS a
      WHERE a.numero = :'numero'::integer
      RETURNING row_to_json(a);
    `
  },

  pagamentos: {
    listar: `
      SELECT COALESCE(
        json_agg(a ORDER BY a.id),
        '[]'::json
      )
      FROM Pagamento a;
    `,

    buscar: `
      SELECT row_to_json(a)
      FROM Pagamento a
      WHERE a.id = :'id'::integer;
    `,

    inserir: `
      INSERT INTO Pagamento AS a (
        id, data, valor_total,
        forma_pagamento, cpf_cliente, numero_contrato
      )
      VALUES (
        :'id'::integer,
        NULLIF(:'data', '')::date,
        :'valor_total'::double precision,
        :'forma_pagamento',
        :'cpf_cliente',
        :'numero_contrato'::integer
      )
      RETURNING row_to_json(a);
    `,

    atualizar: `
      UPDATE Pagamento AS a
      SET data = NULLIF(:'data', '')::date,
          valor_total = :'valor_total'::double precision,
          forma_pagamento = :'forma_pagamento',
          cpf_cliente = :'cpf_cliente',
          numero_contrato = :'numero_contrato'::integer
      WHERE a.id = :'id'::integer
      RETURNING row_to_json(a);
    `,

    excluir: `
      DELETE FROM Pagamento AS a
      WHERE a.id = :'id'::integer
      RETURNING row_to_json(a);
    `
  },

  distribuicoes: {
    listar: `
      SELECT COALESCE(
        json_agg(
          a ORDER BY a.id_pagamento, a.numero_parcela
        ),
        '[]'::json
      )
      FROM Distribui_Se_Em a;
    `,

    buscar: `
      SELECT row_to_json(a)
      FROM Distribui_Se_Em a
      WHERE a.id_pagamento = :'id_pagamento'::integer
        AND a.numero_parcela = :'numero_parcela'::integer;
    `,

    inserir: `
      INSERT INTO Distribui_Se_Em AS a (
        id_pagamento, numero_parcela, valor_alocado
      )
      VALUES (
        :'id_pagamento'::integer,
        :'numero_parcela'::integer,
        :'valor_alocado'::double precision
      )
      RETURNING row_to_json(a);
    `,

    atualizar: `
      UPDATE Distribui_Se_Em AS a
      SET valor_alocado = :'valor_alocado'::double precision
      WHERE a.id_pagamento = :'id_pagamento'::integer
        AND a.numero_parcela = :'numero_parcela'::integer
      RETURNING row_to_json(a);
    `,

    excluir: `
      DELETE FROM Distribui_Se_Em AS a
      WHERE a.id_pagamento = :'id_pagamento'::integer
        AND a.numero_parcela = :'numero_parcela'::integer
      RETURNING row_to_json(a);
    `
  }
};