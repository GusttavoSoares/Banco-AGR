import { blocoSQL, prestacaoSQL } from './comum_sql.js';
import { saldosSQL } from './saldos_sql.js';

export function validarImovelSQL(recurso) {
  const porProposta = `
    i.id IN (
      SELECT id_imovel
      FROM Proposta
      WHERE id = (j->>'id_proposta')::integer
    )
  `;

  const porContrato = `
    i.id IN (
      SELECT p.id_imovel
      FROM Proposta p
      JOIN Contrato c ON c.id_proposta = p.id
      WHERE c.numero = (j->>'numero_contrato')::integer
    )
  `;

  const escopos = {
    imoveis: 'i.id = codigo',

    propostas: `
      i.id = coalesce(
        (j->>'id_imovel')::integer,
        (SELECT id_imovel FROM Proposta WHERE id = codigo)
      )
    `,

    contratos: `
      i.id IN (
        SELECT p.id_imovel
        FROM Proposta p
        JOIN Contrato c ON c.id_proposta = p.id
        WHERE c.numero = codigo
      )
    `,

    analises: porProposta,
    avaliacoes: porProposta,
    participantes: porProposta,

    pagamentos: porContrato,
    registros: porContrato,
    parcelas: porContrato,
    distribuicoes: porContrato,

    casas: "i.id = (j->>'id_imovel')::integer",
    apartamentos: "i.id = (j->>'id_imovel')::integer"
  };

  if (!Object.hasOwn(escopos, recurso)) {
    return '';
  }

  return blocoSQL(`
    SELECT
      i.id,
      i.matricula,
      CASE
        WHEN h.id_imovel IS NULL
         AND a.id_imovel IS NULL
          THEN 'sem registro em Casa ou Apartamento'
        ELSE 'possui registro em Casa e em Apartamento'
      END AS motivo
    INTO problema
    FROM Imovel i
    LEFT JOIN Casa h ON h.id_imovel = i.id
    LEFT JOIN Apartamento a ON a.id_imovel = i.id
    WHERE (${escopos[recurso]})
      AND (
        (h.id_imovel IS NULL AND a.id_imovel IS NULL)
        OR
        (h.id_imovel IS NOT NULL AND a.id_imovel IS NOT NULL)
      )
    ORDER BY i.id
    LIMIT 1;

    IF FOUND THEN
      RAISE EXCEPTION
        'Imóvel ID % (matrícula %): %. Corrija os dados desse imóvel.',
        problema.id,
        problema.matricula,
        problema.motivo;
    END IF;
  `, 'problema RECORD;');
}

function validarTitularSQL(filtro) {
  return blocoSQL(`
    IF EXISTS (
      SELECT 1
      FROM Proposta p
      WHERE (${filtro})
        AND (
          SELECT count(*)
          FROM Participa t
          WHERE t.id_proposta = p.id
            AND t.papel = 'TITULAR'
        ) <> 1
    ) THEN
      RAISE EXCEPTION
        'Cada proposta deve possuir exatamente um titular.';
    END IF;
  `);
}

function validarRegistrosDoImovelSQL() {
  return blocoSQL(`
    IF EXISTS (
      SELECT 1
      FROM Registro r
      JOIN Contrato c ON c.numero = r.numero_contrato
      JOIN Proposta p ON p.id = c.id_proposta
      JOIN Imovel i ON i.id = p.id_imovel
      WHERE i.id = codigo
        AND (
          r.cns_cartorio <> i.cns_cartorio
          OR c.data_assinatura IS NULL
          OR r.data < c.data_assinatura
        )
    ) THEN
      RAISE EXCEPTION
        'Registro exige assinatura anterior e o cartório responsável pelo imóvel.';
    END IF;
  `);
}

function validarContratosSQL(filtro) {
  return blocoSQL(`
    IF EXISTS (
      SELECT 1
      FROM Contrato c
      JOIN Analise_de_credito a ON a.id = c.id_analise
      JOIN Avaliacao v ON v.id = c.id_avaliacao
      JOIN Proposta p ON p.id = c.id_proposta
      WHERE (${filtro})
        AND (
          a.id_proposta <> c.id_proposta
          OR v.id_proposta <> c.id_proposta
          OR a.resultado IS DISTINCT FROM true
          OR v.resultado <> 'APTO'
          OR NOT v.parecer_tecnico
          OR p.situacao <> 'APROVADA'
          OR c.valor_contratado > a.limite_aprovado
          OR c.qtd_parcelas <> a.prazo_aprovado
          OR abs(
            c.taxa_juros_anual::numeric
            - (
              (power(
                1 + a.taxa_mensal_aprovada::numeric / 100,
                12
              ) - 1) * 100
            )
          ) > 0.00001
          OR (
            c.data_assinatura IS NOT NULL
            AND (
              c.data_assinatura < a.data
              OR c.data_assinatura > a.prazo_validade
              OR c.data_assinatura < v.data
              OR c.data_assinatura > v.prazo_validade
            )
          )
          OR ${prestacaoSQL(
            'c.valor_contratado',
            'a.taxa_mensal_aprovada::numeric',
            'c.qtd_parcelas',
            'c.sistema_amortizacao::text'
          )} > (
            SELECT coalesce(sum(t.renda_comprometida), 0)
            FROM Participa t
            WHERE t.id_proposta = c.id_proposta
          ) * a.perc_comprometimento / 100
        )
    ) THEN
      RAISE EXCEPTION
        'Contrato incompatível com proposta, documentos, crédito ou capacidade de pagamento.';
    END IF;

    IF EXISTS (
      WITH alvo AS (
        SELECT DISTINCT p.id_imovel
        FROM Contrato c
        JOIN Proposta p ON p.id = c.id_proposta
        WHERE (${filtro})
      )
      SELECT p.id_imovel
      FROM Contrato c
      JOIN Proposta p ON p.id = c.id_proposta
      JOIN alvo a ON a.id_imovel = p.id_imovel
      WHERE c.situacao_formal <> 'ENCERRADO'
      GROUP BY p.id_imovel
      HAVING count(*) > 1
    ) THEN
      RAISE EXCEPTION
        'O imóvel já possui contrato não encerrado.';
    END IF;

    IF EXISTS (
      SELECT 1
      FROM Contrato c
      WHERE (${filtro})
        AND (
          (
            SELECT count(*)
            FROM Parcela p
            WHERE p.numero_contrato = c.numero
          ) <> c.qtd_parcelas
          OR (
            SELECT min(numero)
            FROM Parcela p
            WHERE p.numero_contrato = c.numero
          ) <> 1
          OR (
            SELECT max(numero)
            FROM Parcela p
            WHERE p.numero_contrato = c.numero
          ) <> c.qtd_parcelas
        )
    ) THEN
      RAISE EXCEPTION
        'O cronograma deve conter as parcelas de 1 até a quantidade contratada.';
    END IF;

    IF EXISTS (
      SELECT 1
      FROM Registro r
      JOIN Contrato c ON c.numero = r.numero_contrato
      JOIN Proposta p ON p.id = c.id_proposta
      JOIN Imovel i ON i.id = p.id_imovel
      WHERE (${filtro})
        AND (
          r.cns_cartorio <> i.cns_cartorio
          OR c.data_assinatura IS NULL
          OR r.data < c.data_assinatura
        )
    ) THEN
      RAISE EXCEPTION
        'Registro exige assinatura anterior e o cartório responsável pelo imóvel.';
    END IF;

    IF EXISTS (
      SELECT 1
      FROM Pagamento g
      JOIN Contrato c ON c.numero = g.numero_contrato
      WHERE (${filtro})
        AND (
          c.data_assinatura IS NULL
          OR g.data < c.data_assinatura
          OR NOT EXISTS (
            SELECT 1
            FROM Participa t
            WHERE t.id_proposta = c.id_proposta
              AND t.cpf_cliente = g.cpf_cliente
          )
          OR g.valor_total <> (
            SELECT coalesce(sum(d.valor_alocado), 0)
            FROM Distribui_Se_Em d
            WHERE d.id_pagamento = g.id
          )
        )
    ) THEN
      RAISE EXCEPTION
        'Pagamento exige participante do contrato, data válida e alocações iguais ao valor total.';
    END IF;

    IF EXISTS (
      ${saldosSQL(`
        greatest(
          CURRENT_DATE,
          coalesce(
            (
              SELECT max(g.data)
              FROM Pagamento g
              WHERE g.numero_contrato = c.numero
            ),
            CURRENT_DATE
          )
        )
      `)}
      SELECT 1
      FROM saldos_calculados s
      JOIN Contrato c ON c.numero = s.numero_contrato
      WHERE (${filtro})
        AND s.saldo < 0
    ) THEN
      RAISE EXCEPTION
        'A alocação ultrapassa o saldo devedor da parcela.';
    END IF;

    IF EXISTS (
      ${saldosSQL('CURRENT_DATE')}
      SELECT 1
      FROM saldos_calculados s
      JOIN Contrato c ON c.numero = s.numero_contrato
      WHERE (${filtro})
        AND c.situacao_formal = 'ENCERRADO'
        AND s.saldo > 0
    ) THEN
      RAISE EXCEPTION
        'Quite o saldo antes de encerrar o contrato.';
    END IF;
  `);
}

export function validarOperacaoSQL(recurso, operacao) {
  const imovel = validarImovelSQL(recurso);

  if (recurso === 'imoveis') {
    return imovel
      + (
        operacao === 'atualizar'
          ? validarRegistrosDoImovelSQL()
          : ''
      );
  }

  if (recurso === 'propostas') {
    return imovel
      + validarTitularSQL('p.id = codigo')
      + (
        operacao === 'atualizar'
          ? validarContratosSQL('c.id_proposta = codigo')
          : ''
      );
  }

  if (
    ['analises', 'avaliacoes', 'participantes'].includes(recurso)
  ) {
    return imovel
      + validarTitularSQL(
        "p.id = (j->>'id_proposta')::integer"
      );
  }

  if (recurso === 'contratos') {
    return imovel
      + validarTitularSQL(`
          p.id IN (
            SELECT id_proposta
            FROM Contrato
            WHERE numero = codigo
          )
        `)
      + validarContratosSQL('c.numero = codigo');
  }

  if (
    ['pagamentos', 'registros', 'parcelas', 'distribuicoes']
      .includes(recurso)
  ) {
    return imovel
      + validarTitularSQL(`
          p.id IN (
            SELECT id_proposta
            FROM Contrato
            WHERE numero = (j->>'numero_contrato')::integer
          )
        `)
      + validarContratosSQL(
        "c.numero = (j->>'numero_contrato')::integer"
      );
  }

  return imovel;
}