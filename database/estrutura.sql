CREATE DOMAIN uf_brasil AS CHAR(2) NOT NULL DEFAULT 'SP'
CHECK (VALUE IN ('AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG',
'PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'));

CREATE DOMAIN status AS VARCHAR(15) NOT NULL DEFAULT 'Solteiro'
CHECK (VALUE IN ('Casado','Divorciado','Viúva','Separado','Solteiro'));

CREATE DOMAIN amortizacao AS VARCHAR(5) NOT NULL DEFAULT 'PRICE'
CHECK (VALUE IN ('PRICE','SAC'));

CREATE DOMAIN condicao AS VARCHAR(5) NOT NULL DEFAULT 'NOVO'
CHECK (VALUE IN ('NOVO','USADO'));

CREATE DOMAIN tipo_pagamento AS VARCHAR(20) NOT NULL DEFAULT 'Débito Automático'
CHECK (VALUE IN ('Débito Automático','Boleto'));

CREATE DOMAIN situacao AS VARCHAR(15) NOT NULL DEFAULT 'ELABORADO'
CHECK (VALUE IN ('ELABORADO','ASSINADO','ENCERRADO'));

CREATE TABLE Cartorio (
    CNS CHAR(6) PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    municipio VARCHAR(255) NOT NULL,
    endereco VARCHAR(255) NOT NULL,
    uf uf_brasil NOT NULL
);

CREATE TABLE Agencia (
    codigo INTEGER PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    endereco VARCHAR(255) NOT NULL
);

CREATE TABLE Funcionario (
    matricula INTEGER PRIMARY KEY,
    cpf CHAR(11) NOT NULL UNIQUE,
    nome VARCHAR(255) NOT NULL,
    cargo VARCHAR(255) NOT NULL,
    email_institucional VARCHAR(255) NOT NULL,
    codigo_agencia INTEGER NOT NULL REFERENCES Agencia(codigo)
);

CREATE TABLE Cliente (
    cpf CHAR(11) PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    nome VARCHAR(255) NOT NULL,
    data_nascimento DATE NOT NULL,
    profissao VARCHAR(255) NOT NULL,
    renda_mensal NUMERIC(16,2) NOT NULL CHECK (renda_mensal >= 0),
    estado_civil status NOT NULL,
    telefone VARCHAR(15) NOT NULL,
    endereco VARCHAR(255) NOT NULL,
    codigo_agencia INTEGER NOT NULL REFERENCES Agencia(codigo)
);

CREATE TABLE Imovel (
    id INTEGER PRIMARY KEY,
    matricula INTEGER NOT NULL,
    endereco VARCHAR(255) NOT NULL,
    area_construida FLOAT NOT NULL CHECK (area_construida > 0),
    condicao condicao NOT NULL,
    habitabilidade BOOLEAN NOT NULL,
    cns_cartorio CHAR(6) NOT NULL REFERENCES Cartorio(CNS),
    UNIQUE (cns_cartorio, matricula)
);

CREATE TABLE Casa (
    id_imovel INTEGER PRIMARY KEY REFERENCES Imovel(id) ON DELETE CASCADE,
    area_terreno FLOAT NOT NULL CHECK (area_terreno > 0),
    qtd_pavimento INTEGER NOT NULL CHECK (qtd_pavimento > 0),
    possui_quintal BOOLEAN NOT NULL
);

CREATE TABLE Apartamento (
    id_imovel INTEGER PRIMARY KEY REFERENCES Imovel(id) ON DELETE CASCADE,
    numero_unidade INTEGER NOT NULL,
    andar INTEGER NOT NULL,
    nome_condominio VARCHAR(255) NOT NULL,
    valor_condominio NUMERIC(16,2) NOT NULL CHECK (valor_condominio >= 0),
    qtd_vagas INTEGER NOT NULL CHECK (qtd_vagas >= 0)
);

CREATE TABLE Proposta (
    id INTEGER PRIMARY KEY,
    data_abertura DATE NOT NULL,
    valor_solicitado NUMERIC(16,2) NOT NULL CHECK (valor_solicitado > 0),
    valor_imovel_informado NUMERIC(16,2) NOT NULL CHECK (valor_imovel_informado > 0),
    prazo_desejado INTEGER NOT NULL CHECK (prazo_desejado > 0),
    situacao VARCHAR(255) NOT NULL
        CHECK (situacao IN ('EM_ANALISE','APROVADA','REJEITADA','CANCELADA')),
    id_imovel INTEGER NOT NULL REFERENCES Imovel(id),
    agencia_codigo INTEGER NOT NULL REFERENCES Agencia(codigo)
);

CREATE TABLE Participa (
    id_proposta INTEGER NOT NULL REFERENCES Proposta(id),
    cpf_cliente CHAR(11) NOT NULL REFERENCES Cliente(cpf),
    papel VARCHAR(15) NOT NULL CHECK (papel IN ('TITULAR','COPROPONENTE')),
    renda_comprometida NUMERIC(16,2) NOT NULL CHECK (renda_comprometida >= 0),
    PRIMARY KEY (id_proposta, cpf_cliente)
);
CREATE UNIQUE INDEX participa_um_titular ON Participa(id_proposta)
WHERE papel = 'TITULAR';

CREATE TABLE Analise_de_credito (
    id INTEGER PRIMARY KEY,
    limite_aprovado NUMERIC(16,2),
    data DATE NOT NULL,
    taxa_mensal_aprovada FLOAT,
    prazo_aprovado INTEGER,
    prazo_validade DATE NOT NULL CHECK (prazo_validade >= data),
    perc_comprometimento FLOAT,
    resultado BOOLEAN,
    parecer TEXT,
    id_proposta INTEGER NOT NULL REFERENCES Proposta(id),
    matricula_funcionario INTEGER NOT NULL REFERENCES Funcionario(matricula),
    CHECK (resultado IS NULL OR (parecer IS NOT NULL AND length(trim(parecer)) > 0)),
    CHECK (resultado IS NOT TRUE OR (
        limite_aprovado IS NOT NULL AND limite_aprovado > 0
        AND taxa_mensal_aprovada IS NOT NULL AND taxa_mensal_aprovada >= 0
        AND prazo_aprovado IS NOT NULL AND prazo_aprovado > 0
        AND perc_comprometimento IS NOT NULL
        AND perc_comprometimento > 0 AND perc_comprometimento <= 100
    ))
);

CREATE TABLE Avaliacao (
    id INTEGER PRIMARY KEY,
    data DATE NOT NULL,
    prazo_validade DATE NOT NULL CHECK (prazo_validade >= data),
    valor_avaliado NUMERIC(16,2) NOT NULL CHECK (valor_avaliado > 0),
    parecer_tecnico BOOLEAN NOT NULL,
    parecer TEXT NOT NULL CHECK (length(trim(parecer)) > 0),
    resultado VARCHAR(255) NOT NULL CHECK (resultado IN ('APTO','INAPTO')),
    id_proposta INTEGER NOT NULL REFERENCES Proposta(id),
    matricula_funcionario INTEGER NOT NULL REFERENCES Funcionario(matricula)
);

CREATE TABLE Contrato (
    numero INTEGER PRIMARY KEY,
    situacao_formal situacao NOT NULL,
    taxa_mora_diaria FLOAT NOT NULL CHECK (taxa_mora_diaria >= 0),
    perc_multa FLOAT NOT NULL CHECK (perc_multa >= 0),
    data_assinatura DATE,
    qtd_parcelas INTEGER NOT NULL CHECK (qtd_parcelas > 0),
    valor_contratado NUMERIC(16,2) NOT NULL CHECK (valor_contratado > 0),
    sistema_amortizacao amortizacao NOT NULL,
    taxa_juros_anual FLOAT NOT NULL CHECK (taxa_juros_anual >= 0),
    matricula_funcionario INTEGER NOT NULL REFERENCES Funcionario(matricula),
    id_proposta INTEGER NOT NULL UNIQUE REFERENCES Proposta(id),
    id_analise INTEGER NOT NULL UNIQUE REFERENCES Analise_de_credito(id),
    id_avaliacao INTEGER NOT NULL REFERENCES Avaliacao(id),
    CHECK ((situacao_formal = 'ELABORADO' AND data_assinatura IS NULL)
        OR (situacao_formal <> 'ELABORADO' AND data_assinatura IS NOT NULL))
);

CREATE TABLE Registro (
    id INTEGER PRIMARY KEY,
    numero_registro INTEGER NOT NULL,
    protocolo VARCHAR(100) NOT NULL,
    data DATE NOT NULL,
    cns_cartorio CHAR(6) NOT NULL REFERENCES Cartorio(CNS),
    numero_contrato INTEGER NOT NULL UNIQUE REFERENCES Contrato(numero),
    UNIQUE (cns_cartorio, numero_registro),
    UNIQUE (cns_cartorio, protocolo)
);

CREATE TABLE Parcela (
    numero INTEGER NOT NULL CHECK (numero > 0),
    data_vencimento DATE NOT NULL,
    valor_base NUMERIC(16,2) NOT NULL CHECK (valor_base > 0),
    encargos NUMERIC(16,2) NOT NULL CHECK (encargos >= 0),
    numero_contrato INTEGER NOT NULL REFERENCES Contrato(numero),
    PRIMARY KEY (numero_contrato, numero)
);

CREATE TABLE Pagamento (
    id INTEGER PRIMARY KEY,
    data DATE NOT NULL,
    valor_total NUMERIC(16,2) NOT NULL CHECK (valor_total > 0),
    forma_pagamento tipo_pagamento NOT NULL,
    cpf_cliente CHAR(11) NOT NULL REFERENCES Cliente(cpf),
    numero_contrato INTEGER NOT NULL REFERENCES Contrato(numero),
    referencia_bancaria VARCHAR(150) NOT NULL UNIQUE,
    UNIQUE (id, numero_contrato)
);

CREATE TABLE Distribui_Se_Em (
    id_pagamento INTEGER NOT NULL,
    numero_contrato INTEGER NOT NULL,
    numero_parcela INTEGER NOT NULL,
    valor_alocado NUMERIC(16,2) NOT NULL CHECK (valor_alocado > 0),
    PRIMARY KEY (id_pagamento, numero_contrato, numero_parcela),
    FOREIGN KEY (id_pagamento, numero_contrato)
        REFERENCES Pagamento(id, numero_contrato),
    FOREIGN KEY (numero_contrato, numero_parcela)
        REFERENCES Parcela(numero_contrato, numero)
);