const f = (
  name,
  label,
  type = "text",
  required = false,
  max,
  choices,
  ref
) => ({
  name,
  label,
  type,
  required,
  max,
  choices,
  ref
});

export const modelos = {
  agencias: {
    label: "Agências",
    table: "Agencia",
    keys: ["codigo"],
    fields: [
      f("codigo", "Código", "integer", true),
      f("nome", "Nome", "text", true, 255),
      f("endereco", "Endereço", "text", true, 255)
    ]
  },

  cartorios: {
    label: "Cartórios",
    table: "Cartorio",
    keys: ["cns"],
    fields: [
      f("cns", "CNS", "text", true, 6),
      f("nome", "Nome", "text", true, 255),
      f("municipio", "Município", "text", true, 255),
      f("endereco", "Endereço", "text", true, 255),
      f("uf", "UF", "text", true, 2, [
        "AC", "AL", "AP", "AM", "BA", "CE", "DF",
        "ES", "GO", "MA", "MT", "MS", "MG", "PA",
        "PB", "PR", "PE", "PI", "RJ", "RN", "RS",
        "RO", "RR", "SC", "SP", "SE", "TO"
      ])
    ]
  },

  registros: {
    label: "Registros",
    table: "Registro",
    keys: ["numero_registro"],
    fields: [
      f("numero_registro", "Número do registro", "integer", true),
      f("data", "Data", "date"),
      f(
        "cns_cartorio",
        "Cartório",
        "text",
        false,
        6,
        null,
        "cartorios"
      )
    ]
  },

  imoveis: {
    label: "Imóveis",
    table: "Imovel",
    keys: ["matricula"],
    fields: [
      f("matricula", "Matrícula", "integer", true),
      f("endereco", "Endereço", "text", true, 255),
      f("area_construida", "Área construída", "number"),
      f(
        "condicao",
        "Condição",
        "text",
        true,
        5,
        ["NOVO", "USADO"]
      ),
      f("habitabilidade", "Habitabilidade", "boolean", true),
      f(
        "cns_cartorio",
        "Cartório",
        "text",
        false,
        6,
        null,
        "cartorios"
      )
    ]
  },

  casas: {
    label: "Casas",
    table: "Casa",
    keys: ["matricula"],
    fields: [
      f(
        "matricula",
        "Matrícula do imóvel",
        "integer",
        true,
        null,
        null,
        "imoveis"
      ),
      f("area_terreno", "Área do terreno", "number", true),
      f("qtd_pavimento", "Pavimentos", "integer", true),
      f("possui_quintal", "Possui quintal", "boolean", true)
    ]
  },

  apartamentos: {
    label: "Apartamentos",
    table: "Apartamento",
    keys: ["matricula"],
    fields: [
      f(
        "matricula",
        "Matrícula do imóvel",
        "integer",
        true,
        null,
        null,
        "imoveis"
      ),
      f("numero_unidade", "Unidade", "integer", true),
      f("andar", "Andar", "integer", true),
      f("nome_condominio", "Condomínio", "text", true, 255),
      f("valor_condominio", "Condomínio (R$)", "number", true),
      f("qtd_vagas", "Vagas", "integer", true)
    ]
  },

  funcionarios: {
    label: "Funcionários",
    table: "Funcionario",
    keys: ["matricula"],
    fields: [
      f("matricula", "Matrícula", "integer", true),
      f("cpf", "CPF", "text", true, 11),
      f("nome", "Nome", "text", true, 255),
      f("cargo", "Cargo", "text", true, 255),
      f(
        "email_institucional",
        "E-mail institucional",
        "text",
        true,
        255
      ),
      f(
        "codigo_agencia",
        "Agência",
        "integer",
        false,
        null,
        null,
        "agencias"
      )
    ]
  },

  clientes: {
    label: "Clientes",
    table: "Cliente",
    keys: ["cpf"],
    fields: [
      f("cpf", "CPF", "text", true, 11),
      f("email", "E-mail", "text", true, 255),
      f("nome", "Nome", "text", true, 255),
      f("data_nascimento", "Nascimento", "date"),
      f("profissao", "Profissão", "text", true, 255),
      f("renda_mensal", "Renda mensal (R$)", "number", true),
      f(
        "estado_civil",
        "Estado civil",
        "text",
        true,
        15,
        ["Casado", "Divorciado", "Viúva", "Separado", "Solteiro"]
      ),
      f("telefone", "Telefone", "text", false, 15),
      f("endereco", "Endereço", "text", true, 255),
      f(
        "codigo_agencia",
        "Agência",
        "integer",
        false,
        null,
        null,
        "agencias"
      )
    ]
  },

  contratos: {
    label: "Contratos",
    table: "Contrato",
    keys: ["numero"],
    fields: [
      f("numero", "Número", "integer", true),
      f(
        "situacao_formal",
        "Situação formal",
        "text",
        true,
        15,
        ["ELABORADO", "REGISTRADO"]
      ),
      f("taxa_mora_diaria", "Mora diária (%)", "number", true),
      f("perc_multa", "Multa (%)", "number", true),
      f("data_assinatura", "Assinatura", "date", true),
      f(
        "qtd_parcelas",
        "Quantidade de parcelas",
        "integer",
        true
      ),
      f(
        "valor_contratado",
        "Valor contratado (R$)",
        "number",
        true
      ),
      f(
        "sistema_mortizacao",
        "Sistema de amortização",
        "text",
        true,
        5,
        ["PRICE", "SAC"]
      ),
      f(
        "taxa_juros_anual",
        "Juros anuais (%)",
        "number",
        true
      ),
      f(
        "numero_registro",
        "Registro",
        "integer",
        true,
        null,
        null,
        "registros"
      ),
      f(
        "matricula_funcionario",
        "Funcionário",
        "integer",
        true,
        null,
        null,
        "funcionarios"
      )
    ]
  },

  propostas: {
    label: "Propostas",
    table: "Proposta",
    keys: ["id"],
    fields: [
      f("id", "ID", "integer", true),
      f("data_abertura", "Abertura", "date"),
      f("valor_solicitado", "Valor solicitado (R$)", "number"),
      f(
        "valor_imovel_informado",
        "Valor informado do imóvel (R$)",
        "number"
      ),
      f("prazo_desejado", "Prazo desejado", "date"),
      f("situacao", "Situação", "text", false, 255),
      f(
        "numero_contrato",
        "Contrato",
        "integer",
        false,
        null,
        null,
        "contratos"
      ),
      f(
        "cpf_cliente",
        "Cliente",
        "text",
        false,
        11,
        null,
        "clientes"
      ),
      f(
        "matricula_imovel",
        "Imóvel",
        "integer",
        false,
        null,
        null,
        "imoveis"
      ),
      f(
        "agencia_codigo",
        "Agência",
        "integer",
        false,
        null,
        null,
        "agencias"
      )
    ]
  },

  avaliacoes: {
    label: "Avaliações",
    table: "Avaliacao",
    keys: ["id"],
    fields: [
      f("id", "ID", "integer", true),
      f("data", "Data", "date", true),
      f("prazo_validade", "Prazo de validade", "text", false, 6),
      f("valor_avaliado", "Valor avaliado (R$)", "number"),
      f(
        "parecer_tecnico",
        "Parecer técnico favorável",
        "boolean",
        true
      ),
      f("resultado", "Resultado", "text", false, 255),
      f(
        "id_proposta",
        "Proposta",
        "integer",
        true,
        null,
        null,
        "propostas"
      ),
      f(
        "matricula_funcionario",
        "Funcionário",
        "integer",
        true,
        null,
        null,
        "funcionarios"
      )
    ]
  },

  analises: {
    label: "Análises de crédito",
    table: "Analise_de_credito",
    keys: ["id"],
    fields: [
      f("id", "ID", "integer", true),
      f("limite_aprovado", "Limite aprovado (R$)", "number"),
      f("data", "Data", "date"),
      f("taxa_mensal_aprovada", "Taxa mensal (%)", "number"),
      f("prazo_aprovado", "Prazo aprovado", "date"),
      f("prazo_validade", "Validade", "date"),
      f("perc_comprometimento", "Comprometimento (%)", "number"),
      f("resultado", "Aprovado", "boolean"),
      f(
        "numero_contrato",
        "Contrato",
        "integer",
        true,
        null,
        null,
        "contratos"
      ),
      f(
        "id_avaliacao",
        "Avaliação",
        "integer",
        true,
        null,
        null,
        "avaliacoes"
      ),
      f(
        "matricula_funcionario",
        "Funcionário",
        "integer",
        true,
        null,
        null,
        "funcionarios"
      )
    ]
  },

  parcelas: {
    label: "Parcelas",
    table: "Parcela",
    keys: ["numero"],
    fields: [
      f("numero", "Número global da parcela", "integer", true),
      f("data_vencimento", "Vencimento", "date", true),
      f("valor_base", "Valor base (R$)", "number", true),
      f("encargos", "Encargos (R$)", "number", true),
      f(
        "numero_contrato",
        "Contrato",
        "integer",
        true,
        null,
        null,
        "contratos"
      )
    ]
  },

  pagamentos: {
    label: "Pagamentos",
    table: "Pagamento",
    keys: ["id"],
    fields: [
      f("id", "ID", "integer", true),
      f("data", "Data", "date"),
      f("valor_total", "Valor total (R$)", "number", true),
      f(
        "forma_pagamento",
        "Forma de pagamento",
        "text",
        true,
        20,
        ["Débito Automático", "Boleto"]
      ),
      f(
        "cpf_cliente",
        "Cliente",
        "text",
        true,
        11,
        null,
        "clientes"
      ),
      f(
        "numero_contrato",
        "Contrato",
        "integer",
        true,
        null,
        null,
        "contratos"
      )
    ]
  },

  distribuicoes: {
    label: "Distribuição dos pagamentos",
    table: "Distribui_Se_Em",
    keys: ["id_pagamento", "numero_parcela"],
    fields: [
      f(
        "id_pagamento",
        "Pagamento",
        "integer",
        true,
        null,
        null,
        "pagamentos"
      ),
      f(
        "numero_parcela",
        "Parcela",
        "integer",
        true,
        null,
        null,
        "parcelas"
      ),
      f("valor_alocado", "Valor alocado (R$)", "number", true)
    ]
  }
};