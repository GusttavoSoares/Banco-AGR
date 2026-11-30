import {
  blocoSQL,
  conferirExistenciaSQL,
  prestacaoSQL
} from './comum_sql.js';

// SQL específico de cada operação.
// O ciclo transacional é compartilhado pelo backend.
export const operacoes = {
  imovel: blocoSQL(`
    ${conferirExistenciaSQL("Imovel", "id")}

    INSERT INTO Imovel (
      id,
      matricula,
      endereco,
      area_construida,
      condicao,
      habitabilidade,
      cns_cartorio
    )
    VALUES (
      codigo,
      (j->>'matricula')::integer,
      j->>'endereco',
      (j->>'area_construida')::float,
      (j->>'condicao')::condicao,
      (j->>'habitabilidade')::boolean,
      j->>'cns_cartorio'
    )
    ON CONFLICT (id) DO UPDATE SET
      matricula = EXCLUDED.matricula,
      endereco = EXCLUDED.endereco,
      area_construida = EXCLUDED.area_construida,
      condicao = EXCLUDED.condicao,
      habitabilidade = EXCLUDED.habitabilidade,
      cns_cartorio = EXCLUDED.cns_cartorio;

    IF j->>'tipo' = 'CASA' THEN
      DELETE FROM Apartamento
      WHERE id_imovel = codigo;

      INSERT INTO Casa (
        id_imovel,
        area_terreno,
        qtd_pavimento,
        possui_quintal
      )
      VALUES (
        codigo,
        (j->>'area_terreno')::float,
        (j->>'qtd_pavimento')::integer,
        (j->>'possui_quintal')::boolean
      )
      ON CONFLICT (id_imovel) DO UPDATE SET
        area_terreno = EXCLUDED.area_terreno,
        qtd_pavimento = EXCLUDED.qtd_pavimento,
        possui_quintal = EXCLUDED.possui_quintal;

    ELSIF j->>'tipo' = 'APARTAMENTO' THEN
      DELETE FROM Casa
      WHERE id_imovel = codigo;

      INSERT INTO Apartamento (
        id_imovel,
        numero_unidade,
        andar,
        nome_condominio,
        valor_condominio,
        qtd_vagas
      )
      VALUES (
        codigo,
        (j->>'numero_unidade')::integer,
        (j->>'andar')::integer,
        j->>'nome_condominio',
        (j->>'valor_condominio')::float,
        (j->>'qtd_vagas')::integer
      )
      ON CONFLICT (id_imovel) DO UPDATE SET
        numero_unidade = EXCLUDED.numero_unidade,
        andar = EXCLUDED.andar,
        nome_condominio = EXCLUDED.nome_condominio,
        valor_condominio = EXCLUDED.valor_condominio,
        qtd_vagas = EXCLUDED.qtd_vagas;

    ELSE
      RAISE EXCEPTION 'Selecione CASA ou APARTAMENTO.';
    END IF;
  `) + `
    SELECT row_to_json(x)
    FROM Imovel x
    WHERE x.id = (:'dados'::jsonb->>'id')::integer;
  `,

  proposta: blocoSQL(`
    ${conferirExistenciaSQL("Proposta", "id")}

    INSERT INTO Proposta (
      id,
      data_abertura,
      valor_solicitado,
      valor_imovel_informado,
      prazo_desejado,
      situacao,
      id_imovel,
      agencia_codigo
    )
    VALUES (
      codigo,
      (j->>'data_abertura')::date,
      (j->>'valor_solicitado')::numeric,
      (j->>'valor_imovel_informado')::numeric,
      (j->>'prazo_desejado')::integer,
      j->>'situacao',
      (j->>'id_imovel')::integer,
      (j->>'agencia_codigo')::integer
    )
    ON CONFLICT (id) DO UPDATE SET
      data_abertura = EXCLUDED.data_abertura,
      valor_solicitado = EXCLUDED.valor_solicitado,
      valor_imovel_informado = EXCLUDED.valor_imovel_informado,
      prazo_desejado = EXCLUDED.prazo_desejado,
      situacao = EXCLUDED.situacao,
      id_imovel = EXCLUDED.id_imovel,
      agencia_codigo = EXCLUDED.agencia_codigo;

    -- Participantes podem ser regravados enquanto não há assinatura.
    IF NOT EXISTS (
      SELECT 1
      FROM Contrato
      WHERE id_proposta = codigo
        AND data_assinatura IS NOT NULL
    ) THEN
      DELETE FROM Participa
      WHERE id_proposta = codigo;

      FOR x IN
        SELECT value
        FROM jsonb_array_elements(j->'participantes')
      LOOP
        INSERT INTO Participa (
          id_proposta,
          cpf_cliente,
          papel,
          renda_comprometida
        )
        VALUES (
          codigo,
          x->>'cpf_cliente',
          x->>'papel',
          (x->>'renda_comprometida')::numeric
        );
      END LOOP;

    -- Após a assinatura, os participantes devem permanecer iguais.
    ELSIF (
      SELECT coalesce(
        jsonb_agg(
          jsonb_build_object(
            'cpf_cliente', trim(cpf_cliente),
            'papel', papel,
            'renda_comprometida', renda_comprometida
          )
          ORDER BY cpf_cliente
        ),
        '[]'::jsonb
      )
      FROM Participa
      WHERE id_proposta = codigo
    ) IS DISTINCT FROM (
      SELECT coalesce(
        jsonb_agg(
          jsonb_build_object(
            'cpf_cliente', trim(value->>'cpf_cliente'),
            'papel', value->>'papel',
            'renda_comprometida',
              (value->>'renda_comprometida')::numeric
          )
          ORDER BY value->>'cpf_cliente'
        ),
        '[]'::jsonb
      )
      FROM jsonb_array_elements(j->'participantes')
    ) THEN
      RAISE EXCEPTION
        'Os participantes estão congelados pela assinatura.';
    END IF;
  `, `
    x JSONB;
  `) + `
    SELECT row_to_json(x)
    FROM Proposta x
    WHERE x.id = (:'dados'::jsonb->>'id')::integer;
  `,

  contrato: blocoSQL(`
    ${conferirExistenciaSQL("Contrato", "numero")}

    SELECT *
    INTO a
    FROM Analise_de_credito
    WHERE id = (j->>'id_analise')::integer;

    SELECT *
    INTO v
    FROM Avaliacao
    WHERE id = (j->>'id_avaliacao')::integer;

    IF a.prazo_validade < coalesce(
         nullif(j->>'data_assinatura', '')::date,
         CURRENT_DATE
       )
       OR a.data > coalesce(
         nullif(j->>'data_assinatura', '')::date,
         CURRENT_DATE
       )
       OR v.prazo_validade < coalesce(
         nullif(j->>'data_assinatura', '')::date,
         CURRENT_DATE
       )
       OR v.data > coalesce(
         nullif(j->>'data_assinatura', '')::date,
         CURRENT_DATE
       )
    THEN
      RAISE EXCEPTION 'Selecione análise e avaliação vigentes.';
    END IF;

    INSERT INTO Contrato (
      numero,
      situacao_formal,
      taxa_mora_diaria,
      perc_multa,
      data_assinatura,
      qtd_parcelas,
      valor_contratado,
      sistema_amortizacao,
      taxa_juros_anual,
      matricula_funcionario,
      id_proposta,
      id_analise,
      id_avaliacao
    )
    VALUES (
      codigo,
      j->>'situacao_formal',
      (j->>'taxa_mora_diaria')::float,
      (j->>'perc_multa')::float,
      nullif(j->>'data_assinatura', '')::date,
      a.prazo_aprovado,
      (j->>'valor_contratado')::numeric,
      (j->>'sistema_amortizacao')::amortizacao,
      (
        (
          power(
            1 + a.taxa_mensal_aprovada::numeric / 100,
            12
          ) - 1
        ) * 100
      )::float,
      (j->>'matricula_funcionario')::integer,
      (j->>'id_proposta')::integer,
      a.id,
      v.id
    );

    SELECT *
    INTO c
    FROM Contrato
    WHERE numero = codigo;

    SELECT taxa_mensal_aprovada::numeric / 100
    INTO taxa
    FROM Analise_de_credito
    WHERE id = c.id_analise;

    IF primeiro IS NULL
       OR (
         c.data_assinatura IS NOT NULL
         AND primeiro <= c.data_assinatura
       )
    THEN
      RAISE EXCEPTION
        'O primeiro vencimento deve ser posterior à assinatura.';
    END IF;

    saldo := c.valor_contratado;

    prest := ${prestacaoSQL(
      "saldo",
      "taxa*100",
      "c.qtd_parcelas",
      "c.sistema_amortizacao::text"
    )};

    FOR k IN 1..c.qtd_parcelas LOOP
      juros := round(saldo * taxa, 2);

      IF c.sistema_amortizacao::text = 'SAC' THEN
        amort := round(
          c.valor_contratado / c.qtd_parcelas,
          2
        );
      ELSE
        amort := prest - juros;
      END IF;

      IF k = c.qtd_parcelas THEN
        amort := saldo;
      END IF;

      INSERT INTO Parcela (
        numero_contrato,
        numero,
        data_vencimento,
        valor_base,
        encargos
      )
      VALUES (
        codigo,
        k,
        (primeiro + make_interval(months => k - 1))::date,
        amort + juros,
        0
      );

      saldo := saldo - amort;
    END LOOP;
  `, `
    a Analise_de_credito%ROWTYPE;
    v Avaliacao%ROWTYPE;
    c Contrato%ROWTYPE;
    taxa NUMERIC;
    saldo NUMERIC;
    juros NUMERIC;
    amort NUMERIC;
    prest NUMERIC;
    k INTEGER;
    primeiro DATE := nullif(
      j->>'primeiro_vencimento',
      ''
    )::date;
  `) + `
    SELECT row_to_json(x)
    FROM Contrato x
    WHERE x.numero = (:'dados'::jsonb->>'numero')::integer;
  `,

  pagamento: blocoSQL(`
    ${conferirExistenciaSQL("Pagamento", "id")}

    INSERT INTO Pagamento (
      id,
      data,
      valor_total,
      forma_pagamento,
      cpf_cliente,
      numero_contrato,
      referencia_bancaria
    )
    VALUES (
      codigo,
      (j->>'data')::date,
      (j->>'valor_total')::numeric,
      (j->>'forma_pagamento')::tipo_pagamento,
      j->>'cpf_cliente',
      (j->>'numero_contrato')::integer,
      j->>'referencia_bancaria'
    );

    FOR x IN
      SELECT value
      FROM jsonb_array_elements(j->'alocacoes')
    LOOP
      INSERT INTO Distribui_Se_Em (
        id_pagamento,
        numero_contrato,
        numero_parcela,
        valor_alocado
      )
      VALUES (
        codigo,
        (j->>'numero_contrato')::integer,
        (x->>'numero_parcela')::integer,
        (x->>'valor_alocado')::numeric
      );
    END LOOP;
  `, `
    x JSONB;
  `) + `
    SELECT row_to_json(x)
    FROM Pagamento x
    WHERE x.id = (:'dados'::jsonb->>'id')::integer;
  `
};