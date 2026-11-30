// Metadados compartilhados pelos formulários e pela validação.
// Não executam SQL nem criam tabelas.
export const modelos = {
  "agencias": {
    "label": "Agências",
    "table": "Agencia",
    "keys": ["codigo"],
    fields: [
      {"name":"codigo","label":"Código","type":"integer","required":true},
      {"name":"nome","label":"Nome","type":"text","required":true,"max":255},
      {"name":"endereco","label":"Endereço","type":"text","required":true,"max":255}
    ]
  },
  "cartorios": {
    "label": "Cartórios",
    "table": "Cartorio",
    "keys": ["cns"],
    fields: [
      {"name":"cns","label":"CNS","type":"text","required":true,"max":6},
      {"name":"nome","label":"Nome","type":"text","required":true,"max":255},
      {"name":"municipio","label":"Município","type":"text","required":true,"max":255},
      {"name":"endereco","label":"Endereço","type":"text","required":true,"max":255},
      {"name":"uf","label":"UF","type":"text","required":true,"max":2,"choices":["AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"]}
    ]
  },
  "registros": {
    "label": "Registros",
    "table": "Registro",
    "keys": ["id"],
    fields: [
      {"name":"numero_registro","label":"Número do registro","type":"integer","required":true},
      {"name":"data","label":"Data","type":"date","required":true},
      {"name":"cns_cartorio","label":"Cartório","type":"text","required":true,"max":6,"choices":null,"ref":"cartorios"},
      {"name":"id","label":"ID do registro","type":"integer","required":true},
      {"name":"protocolo","label":"Protocolo","type":"text","required":true},
      {"name":"numero_contrato","label":"Contrato","type":"integer","required":true,"ref":"contratos"}
    ]
  },
  "imoveis": {
    "label": "Imóveis",
    "table": "Imovel",
    "keys": ["id"],
    fields: [
      {"name":"matricula","label":"Matrícula","type":"integer","required":true},
      {"name":"endereco","label":"Endereço","type":"text","required":true,"max":255},
      {"name":"area_construida","label":"Área construída","type":"number","required":true},
      {"name":"condicao","label":"Condição","type":"text","required":true,"max":5,"choices":["NOVO","USADO"]},
      {"name":"habitabilidade","label":"Habitabilidade","type":"boolean","required":true},
      {"name":"cns_cartorio","label":"Cartório","type":"text","required":true,"max":6,"choices":null,"ref":"cartorios"},
      {"name":"id","label":"ID do imóvel","type":"integer","required":true},
      {"name":"tipo","label":"Tipo","type":"text","required":true,"ref":null,"choices":["CASA","APARTAMENTO"]},
      {"name":"area_terreno","label":"Área do terreno","type":"number","required":false},
      {"name":"qtd_pavimento","label":"Pavimentos","type":"integer","required":false},
      {"name":"possui_quintal","label":"Quintal","type":"boolean","required":false},
      {"name":"numero_unidade","label":"Unidade","type":"integer","required":false},
      {"name":"andar","label":"Andar","type":"integer","required":false},
      {"name":"nome_condominio","label":"Condomínio","type":"text","required":false},
      {"name":"valor_condominio","label":"Condomínio (R$)","type":"number","required":false},
      {"name":"qtd_vagas","label":"Vagas","type":"integer","required":false}
    ]
  },
  "casas": {
    "label": "Casas",
    "table": "Casa",
    "keys": ["id_imovel"],
    "apenasConsulta": true,
    fields: [
      {"name":"id_imovel","label":"ID do imóvel","type":"integer","required":true,"max":null,"choices":null,"ref":"imoveis"},
      {"name":"area_terreno","label":"Área do terreno","type":"number","required":true},
      {"name":"qtd_pavimento","label":"Pavimentos","type":"integer","required":true},
      {"name":"possui_quintal","label":"Possui quintal","type":"boolean","required":true}
    ]
  },
  "apartamentos": {
    "label": "Apartamentos",
    "table": "Apartamento",
    "keys": ["id_imovel"],
    "apenasConsulta": true,
    fields: [
      {"name":"id_imovel","label":"ID do imóvel","type":"integer","required":true,"max":null,"choices":null,"ref":"imoveis"},
      {"name":"numero_unidade","label":"Unidade","type":"integer","required":true},
      {"name":"andar","label":"Andar","type":"integer","required":true},
      {"name":"nome_condominio","label":"Condomínio","type":"text","required":true,"max":255},
      {"name":"valor_condominio","label":"Condomínio (R$)","type":"number","required":true},
      {"name":"qtd_vagas","label":"Vagas","type":"integer","required":true}
    ]
  },
  "funcionarios": {
    "label": "Funcionários",
    "table": "Funcionario",
    "keys": ["matricula"],
    fields: [
      {"name":"matricula","label":"Matrícula","type":"integer","required":true},
      {"name":"cpf","label":"CPF","type":"text","required":true,"max":11},
      {"name":"nome","label":"Nome","type":"text","required":true,"max":255},
      {"name":"cargo","label":"Cargo","type":"text","required":true,"max":255},
      {"name":"email_institucional","label":"E-mail institucional","type":"text","required":true,"max":255},
      {"name":"codigo_agencia","label":"Agência","type":"integer","required":true,"max":null,"choices":null,"ref":"agencias"}
    ]
  },
  "clientes": {
    "label": "Clientes",
    "table": "Cliente",
    "keys": ["cpf"],
    fields: [
      {"name":"cpf","label":"CPF","type":"text","required":true,"max":11},
      {"name":"email","label":"E-mail","type":"text","required":true,"max":255},
      {"name":"nome","label":"Nome","type":"text","required":true,"max":255},
      {"name":"data_nascimento","label":"Nascimento","type":"date","required":true},
      {"name":"profissao","label":"Profissão","type":"text","required":true,"max":255},
      {"name":"renda_mensal","label":"Renda mensal (R$)","type":"number","required":true},
      {"name":"estado_civil","label":"Estado civil","type":"text","required":true,"max":15,"choices":["Casado","Divorciado","Viúva","Separado","Solteiro"]},
      {"name":"telefone","label":"Telefone","type":"text","required":true,"max":15},
      {"name":"endereco","label":"Endereço","type":"text","required":true,"max":255},
      {"name":"codigo_agencia","label":"Agência","type":"integer","required":true,"max":null,"choices":null,"ref":"agencias"}
    ]
  },
  "contratos": {
    "label": "Contratos",
    "table": "Contrato",
    "keys": ["numero"],
    "editaveis": ["situacao_formal","data_assinatura","matricula_funcionario"],
    "semExcluir": true,
    fields: [
      {"name":"numero","label":"Número","type":"integer","required":true},
      {"name":"situacao_formal","label":"Situação formal","type":"text","required":true,"max":15,"choices":["ELABORADO","ASSINADO","ENCERRADO"]},
      {"name":"taxa_mora_diaria","label":"Mora diária (%)","type":"number","required":true},
      {"name":"perc_multa","label":"Multa (%)","type":"number","required":true},
      {"name":"data_assinatura","label":"Assinatura","type":"date","required":false},
      {"name":"valor_contratado","label":"Valor contratado (R$)","type":"number","required":true},
      {"name":"sistema_amortizacao","label":"Sistema de amortização","type":"text","required":true,"max":5,"choices":["PRICE","SAC"]},
      {"name":"matricula_funcionario","label":"Funcionário","type":"integer","required":true,"max":null,"choices":null,"ref":"funcionarios"},
      {"name":"id_proposta","label":"Proposta","type":"integer","required":true,"ref":"propostas"},
      {"name":"id_analise","label":"Análise aprovada","type":"integer","required":true,"ref":"analises"},
      {"name":"id_avaliacao","label":"Avaliação apta","type":"integer","required":true,"ref":"avaliacoes"},
      {"name":"primeiro_vencimento","label":"Primeiro vencimento","type":"date","required":false}
    ]
  },
  "propostas": {
    "label": "Propostas",
    "table": "Proposta",
    "keys": ["id"],
    fields: [
      {"name":"id","label":"ID","type":"integer","required":true},
      {"name":"data_abertura","label":"Abertura","type":"date","required":true},
      {"name":"valor_solicitado","label":"Valor solicitado (R$)","type":"number","required":true},
      {"name":"valor_imovel_informado","label":"Valor informado do imóvel (R$)","type":"number","required":true},
      {"name":"prazo_desejado","label":"Prazo (meses)","type":"integer","required":true},
      {"name":"situacao","label":"Situação","type":"text","required":true,"max":255,"choices":["EM_ANALISE","APROVADA","REJEITADA","CANCELADA"]},
      {"name":"agencia_codigo","label":"Agência","type":"integer","required":true,"max":null,"choices":null,"ref":"agencias"},
      {"name":"id_imovel","label":"Imóvel","type":"integer","required":true,"ref":"imoveis"},
      {"name":"participantes","label":"Participantes","type":"participantes","required":true}
    ]
  },
  "avaliacoes": {
    "label": "Avaliações",
    "table": "Avaliacao",
    "keys": ["id"],
    "historico": true,
    fields: [
      {"name":"id","label":"ID","type":"integer","required":true},
      {"name":"data","label":"Data","type":"date","required":true},
      {"name":"prazo_validade","label":"Prazo de validade","type":"date","required":true},
      {"name":"valor_avaliado","label":"Valor avaliado (R$)","type":"number","required":true},
      {"name":"parecer_tecnico","label":"Parecer técnico favorável","type":"boolean","required":true},
      {"name":"resultado","label":"Resultado","type":"text","required":true,"max":255,"choices":["APTO","INAPTO"]},
      {"name":"id_proposta","label":"Proposta","type":"integer","required":true,"max":null,"choices":null,"ref":"propostas"},
      {"name":"matricula_funcionario","label":"Funcionário","type":"integer","required":true,"max":null,"choices":null,"ref":"funcionarios"},
      {"name":"parecer","label":"Parecer técnico detalhado","type":"text","multiline":true,"required":true}
    ]
  },
  "analises": {
    "label": "Análises de crédito",
    "table": "Analise_de_credito",
    "keys": ["id"],
    "historico": true,
    fields: [
      {"name":"id","label":"ID","type":"integer","required":true},
      {"name":"limite_aprovado","label":"Limite aprovado (R$)","type":"number","required":false},
      {"name":"data","label":"Data","type":"date","required":true},
      {"name":"taxa_mensal_aprovada","label":"Taxa mensal (%)","type":"number","required":false},
      {"name":"prazo_aprovado","label":"Prazo aprovado (meses)","type":"integer","required":false},
      {"name":"prazo_validade","label":"Validade","type":"date","required":true},
      {"name":"perc_comprometimento","label":"Comprometimento (%)","type":"number","required":false},
      {"name":"resultado","label":"Aprovado","type":"boolean","required":false},
      {"name":"matricula_funcionario","label":"Funcionário","type":"integer","required":true,"max":null,"choices":null,"ref":"funcionarios"},
      {"name":"id_proposta","label":"Proposta","type":"integer","required":true,"ref":"propostas"},
      {"name":"parecer","label":"Parecer","type":"text","multiline":true,"required":false}
    ]
  },
  "parcelas": {
    "label": "Parcelas",
    "table": "Parcela",
    "keys": ["numero_contrato","numero"],
    "semInserir": true,
    "semExcluir": true,
    "editaveis": ["encargos"],
    fields: [
      {"name":"numero","label":"Número da parcela","type":"integer","required":true},
      {"name":"data_vencimento","label":"Vencimento","type":"date","required":true},
      {"name":"valor_base","label":"Valor base (R$)","type":"number","required":true},
      {"name":"encargos","label":"Encargos (R$)","type":"number","required":true},
      {"name":"numero_contrato","label":"Contrato","type":"integer","required":true,"max":null,"choices":null,"ref":"contratos"}
    ]
  },
  "pagamentos": {
    "label": "Pagamentos",
    "table": "Pagamento",
    "keys": ["id"],
    "historico": true,
    fields: [
      {"name":"id","label":"ID","type":"integer","required":true},
      {"name":"data","label":"Data","type":"date","required":true},
      {"name":"valor_total","label":"Valor total (R$)","type":"number","required":true},
      {"name":"forma_pagamento","label":"Forma de pagamento","type":"text","required":true,"max":20,"choices":["Débito Automático","Boleto"]},
      {"name":"cpf_cliente","label":"Cliente","type":"text","required":true,"max":11,"choices":null,"ref":"clientes"},
      {"name":"numero_contrato","label":"Contrato","type":"integer","required":true,"max":null,"choices":null,"ref":"contratos"},
      {"name":"referencia_bancaria","label":"Referência bancária","type":"text","required":true},
      {"name":"alocacoes","label":"Alocações","type":"alocacoes","required":true}
    ]
  },
  "distribuicoes": {
    "label": "Distribuição dos pagamentos",
    "table": "Distribui_Se_Em",
    "keys": ["id_pagamento","numero_contrato","numero_parcela"],
    "apenasConsulta": true,
    fields: [
      {"name":"id_pagamento","label":"Pagamento","type":"integer","required":true,"max":null,"choices":null,"ref":"pagamentos"},
      {"name":"numero_parcela","label":"Parcela","type":"integer","required":true,"max":null,"choices":null,"ref":"parcelas"},
      {"name":"valor_alocado","label":"Valor alocado (R$)","type":"number","required":true},
      {"name":"numero_contrato","label":"Contrato","type":"integer","required":true,"ref":"contratos"}
    ]
  },
  "participantes": {
    "label": "Participantes",
    "table": "Participa",
    "keys": ["id_proposta","cpf_cliente"],
    "apenasConsulta": true,
    fields: [
      {"name":"id_proposta","label":"Proposta","type":"integer","required":true,"ref":"propostas"},
      {"name":"cpf_cliente","label":"Cliente","type":"text","required":true,"ref":"clientes"},
      {"name":"papel","label":"Papel","type":"text","required":true,"ref":null,"choices":["TITULAR","COPROPONENTE"]},
      {"name":"renda_comprometida","label":"Renda comprometida (R$)","type":"number","required":true}
    ]
  },
};

// Identificadores internos preenchidos exclusivamente pelo backend.
export const chavesAutomaticas={agencias:'codigo',funcionarios:'matricula',imoveis:'id',propostas:'id',analises:'id',avaliacoes:'id',contratos:'numero',registros:'id',pagamentos:'id'};
