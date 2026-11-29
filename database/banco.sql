CREATE DATABASE BANCO_AGR;
\connect

CREATE DOMAIN uf_brasil AS CHAR(2)
NOT NULL
DEFAULT 'SP'
CHECK (
    VALUE IN (
        'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 
        'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 
        'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
    )
);

CREATE DOMAIN status AS VARCHAR(15)
NOT NULL
DEFAULT 'Solteiro'
CHECK (
    VALUE IN (
        'Casado', 'Divorciado', 'Viúva', 'Separado', 'Solteiro'
    )
);

CREATE DOMAIN mortizacao AS VARCHAR(5)
NOT NULL
DEFAULT 'PRICE'
CHECK (
    VALUE IN (
        'PRICE', 'SAC'
    )
);

CREATE DOMAIN condicao AS VARCHAR(5)
NOT NULL
DEFAULT 'NOVO'
CHECK (
    VALUE IN (
        'NOVO', 'USADO'
    )
);

CREATE DOMAIN tipo_pagamento AS VARCHAR(20)
NOT NULL
DEFAULT 'Débito Automático'
CHECK (
    VALUE IN (
        'Débito Automático', 'Boleto'
    )
);

CREATE DOMAIN situacao AS VARCHAR(15)
NOT NULL
DEFAULT 'ELABORADO'
CHECK (
    VALUE IN (
        'ELABORADO', 'REGISTRADO'
    )
);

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

CREATE TABLE Registro (
    numero_registro INTEGER PRIMARY KEY,
    data DATE,
    cns_cartorio CHAR(6),
    FOREIGN KEY (cns_cartorio) REFERENCES Cartorio(CNS)
);

CREATE TABLE Imovel (
    matricula INTEGER PRIMARY KEY,
    endereco VARCHAR(255) NOT NULL,
    area_construida FLOAT,
    condicao condicao NOT NULL,
    habitabilidade BOOLEAN NOT NULL,
    cns_cartorio CHAR(6),
    FOREIGN KEY (cns_cartorio) REFERENCES Cartorio(CNS)
);

CREATE TABLE Funcionario (
    matricula INTEGER PRIMARY KEY,
    cpf CHAR(11) NOT NULL,
    nome VARCHAR(255) NOT NULL,
    cargo VARCHAR(255) NOT NULL,
    email_institucional VARCHAR(255) NOT NULL,
    codigo_agencia INTEGER,
    FOREIGN KEY (codigo_agencia) REFERENCES Agencia(codigo)
);

CREATE TABLE Cliente (
    cpf CHAR(11) PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    nome VARCHAR(255) NOT NULL,
    data_nascimento DATE,
    profissao VARCHAR(255) NOT NULL,
    renda_mensal FLOAT NOT NULL,
    estado_civil status NOT NULL,
    telefone VARCHAR(15),
    endereco VARCHAR(255) NOT NULL,
    codigo_agencia INTEGER,
    FOREIGN KEY (codigo_agencia) REFERENCES Agencia(codigo)
);

CREATE TABLE Casa (
    matricula INTEGER PRIMARY KEY,
    area_terreno FLOAT NOT NULL,
    qtd_pavimento INTEGER NOT NULL,
    possui_quintal BOOLEAN NOT NULL,
    FOREIGN KEY (matricula) REFERENCES Imovel(matricula)
);

CREATE TABLE Apartamento (
    matricula INTEGER PRIMARY KEY,
    numero_unidade INTEGER NOT NULL,
    andar INTEGER NOT NULL,
    nome_condominio VARCHAR(255) NOT NULL,
    valor_condominio FLOAT NOT NULL,
    qtd_vagas INTEGER NOT NULL,
    FOREIGN KEY (matricula) REFERENCES Imovel(matricula)
);

CREATE TABLE Contrato (
    numero INTEGER PRIMARY KEY,
    situacao_formal situacao NOT NULL,
    taxa_mora_diaria FLOAT NOT NULL,
    perc_multa FLOAT NOT NULL,
    data_assinatura DATE NOT NULL,
    qtd_parcelas INTEGER NOT NULL,
    valor_contratado FLOAT NOT NULL,
    sistema_mortizacao mortizacao NOT NULL,
    taxa_juros_anual FLOAT NOT NULL,
    numero_registro INTEGER NOT NULL,
    matricula_funcionario INTEGER NOT NULL,
    FOREIGN KEY (numero_registro) REFERENCES Registro(numero_registro),
    FOREIGN KEY (matricula_funcionario) REFERENCES Funcionario(matricula)
);

CREATE TABLE Proposta (
    id INTEGER PRIMARY KEY,
    data_abertura DATE,
    valor_solicitado FLOAT,
    valor_imovel_informado FLOAT,
    prazo_desejado DATE,
    situacao VARCHAR(255),
    numero_contrato INTEGER,
    cpf_cliente CHAR(11),
    matricula_imovel INTEGER,
    agencia_codigo INTEGER,
    FOREIGN KEY (numero_contrato) REFERENCES Contrato(numero),
    FOREIGN KEY (cpf_cliente) REFERENCES Cliente(cpf),
    FOREIGN KEY (matricula_imovel) REFERENCES Imovel(matricula),
    FOREIGN KEY (agencia_codigo) REFERENCES Agencia(codigo)
);

CREATE TABLE Avaliacao (
    id INTEGER PRIMARY KEY,
    data DATE NOT NULL,
    prazo_validade CHAR(6),
    valor_avaliado FLOAT,
    parecer_tecnico BOOLEAN NOT NULL,
    resultado VARCHAR(255),
    id_proposta INTEGER NOT NULL,
    matricula_funcionario INTEGER NOT NULL,
    FOREIGN KEY (matricula_funcionario) REFERENCES Funcionario(matricula),
    FOREIGN KEY (id_proposta) REFERENCES Proposta(id)
);

CREATE TABLE Analise_de_credito (
    id INTEGER PRIMARY KEY,
    limite_aprovado FLOAT,
    data DATE,
    taxa_mensal_aprovada FLOAT,
    prazo_aprovado DATE,
    prazo_validade DATE,
    perc_comprometimento FLOAT,
    resultado BOOLEAN,
    numero_contrato INTEGER NOT NULL,
    id_avaliacao INTEGER NOT NULL,
    matricula_funcionario INTEGER NOT NULL,
    FOREIGN KEY (numero_contrato) REFERENCES Contrato(numero),
    FOREIGN KEY (id_avaliacao) REFERENCES Avaliacao(id),
    FOREIGN KEY (matricula_funcionario) REFERENCES Funcionario(matricula)
);

CREATE TABLE Parcela (
    numero INTEGER PRIMARY KEY,
    data_vencimento DATE NOT NULL,
    valor_base FLOAT NOT NULL,
    encargos FLOAT NOT NULL,
    numero_contrato INTEGER NOT NULL,
    FOREIGN KEY (numero_contrato) REFERENCES Contrato(numero)
);

CREATE TABLE Pagamento (
    id INTEGER PRIMARY KEY,
    data DATE,
    valor_total FLOAT NOT NULL,
    forma_pagamento tipo_pagamento NOT NULL,
    cpf_cliente CHAR(11) NOT NULL,
    numero_contrato INTEGER NOT NULL,
    FOREIGN KEY (cpf_cliente) REFERENCES Cliente(cpf),
    FOREIGN KEY (numero_contrato) REFERENCES Contrato(numero)
);

CREATE TABLE Distribui_Se_Em (
    id_pagamento INTEGER,
    numero_parcela INTEGER,
    valor_alocado FLOAT NOT NULL,
    PRIMARY KEY (id_pagamento, numero_parcela),
    FOREIGN KEY (id_pagamento) REFERENCES Pagamento(id),
    FOREIGN KEY (numero_parcela) REFERENCES Parcela(numero)
);