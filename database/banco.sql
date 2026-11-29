CREATE DATABASE BANCO_AGR;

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


-- INSERÇÃO DE DADOS 


BEGIN;

-- =====================================================
-- 1. CARTORIO (27 registros)
-- =====================================================

INSERT INTO Cartorio (CNS, nome, municipio, endereco, uf)
SELECT
    LPAD(g::TEXT, 6, '0'),
    'Cartorio de Registro de Imoveis ' || g,
    (ARRAY[
        'Sao Paulo', 'Campinas', 'Santos', 'Ribeirao Preto',
        'Sorocaba', 'Curitiba', 'Rio de Janeiro', 'Belo Horizonte',
        'Porto Alegre', 'Florianopolis', 'Goiania', 'Salvador',
        'Recife', 'Fortaleza', 'Brasilia'
    ])[((g - 1) % 15) + 1],
    'Rua ' || g || ', numero ' || (100 + g),
    (ARRAY[
        'SP','SP','SP','SP','SP','PR','RJ','MG','RS',
        'SC','GO','BA','PE','CE','DF'
    ])[((g - 1) % 15) + 1]
FROM generate_series(1, 27) g;


-- =====================================================
-- 2. AGENCIA (30 registros)
-- =====================================================

INSERT INTO Agencia (codigo, nome, endereco)
SELECT
    g,
    'Agencia Bancaria ' || g,
    'Avenida Principal, numero ' || (1000 + g)
FROM generate_series(1, 30) g;


-- =====================================================
-- 3. REGISTRO (500 registros)
-- =====================================================

INSERT INTO Registro (numero_registro, data, cns_cartorio)
SELECT
    g,
    DATE '2020-01-01' + (g % 2000),
    LPAD((((g - 1) % 27) + 1)::TEXT, 6, '0')
FROM generate_series(1, 500) g;


-- =====================================================
-- 4. IMOVEL (1000 registros)
-- =====================================================

INSERT INTO Imovel (
    matricula, endereco, area_construida,
    condicao, habitabilidade, cns_cartorio
)
SELECT
    g,
    'Rua ' || g || ', numero ' || (100 + g),
    45 + (g % 350),
    CASE WHEN g % 3 = 0 THEN 'USADO' ELSE 'NOVO' END,
    g % 10 <> 0,
    LPAD((((g - 1) % 27) + 1)::TEXT, 6, '0')
FROM generate_series(1, 1000) g;


-- =====================================================
-- 5. FUNCIONARIO (150 registros)
-- =====================================================

INSERT INTO Funcionario (
    matricula, cpf, nome, cargo,
    email_institucional, codigo_agencia
)
SELECT
    g,
    LPAD((10000000000 + g)::TEXT, 11, '0'),
    'Funcionario ' || g,
    (ARRAY[
        'Gerente', 'Analista de Credito',
        'Assistente Administrativo', 'Avaliador',
        'Atendente', 'Supervisor'
    ])[((g - 1) % 6) + 1],
    'funcionario' || g || '@banco.com.br',
    ((g - 1) % 30) + 1
FROM generate_series(1, 150) g;


-- =====================================================
-- 6. CLIENTE (1000 registros)
-- =====================================================

INSERT INTO Cliente (
    cpf, email, nome, data_nascimento,
    profissao, renda_mensal, estado_civil,
    telefone, endereco, codigo_agencia
)
SELECT
    LPAD((20000000000 + g)::TEXT, 11, '0'),
    'cliente' || g || '@email.com',
    'Cliente ' || g,
    DATE '1960-01-01' + (g % 14000),
    (ARRAY[
        'Professor', 'Engenheiro', 'Medico',
        'Advogado', 'Analista de Sistemas',
        'Administrador', 'Empresario',
        'Contador', 'Vendedor', 'Arquiteto'
    ])[((g - 1) % 10) + 1],
    2500 + (g % 30) * 500,
    (ARRAY[
        'Solteiro', 'Casado', 'Divorciado',
        'Viúva', 'Separado'
    ])[((g - 1) % 5) + 1],
    '(11) 9' || LPAD((10000000 + g)::TEXT, 8, '0'),
    'Rua dos Clientes, numero ' || g,
    ((g - 1) % 30) + 1
FROM generate_series(1, 1000) g;


-- =====================================================
-- 7. CASA (500 registros)
-- =====================================================

INSERT INTO Casa (
    matricula, area_terreno,
    qtd_pavimento, possui_quintal
)
SELECT
    g,
    100 + (g % 500),
    1 + (g % 3),
    g % 2 = 0
FROM generate_series(1, 500) g;


-- =====================================================
-- 8. APARTAMENTO (500 registros)
-- =====================================================

INSERT INTO Apartamento (
    matricula, numero_unidade, andar,
    nome_condominio, valor_condominio, qtd_vagas
)
SELECT
    g + 500,
    100 + g,
    g % 25,
    'Condominio Residencial ' || g,
    250 + (g % 20) * 50,
    g % 4
FROM generate_series(1, 500) g;


-- =====================================================
-- 9. CONTRATO (500 registros)
-- =====================================================

INSERT INTO Contrato (
    numero, situacao_formal, taxa_mora_diaria,
    perc_multa, data_assinatura, qtd_parcelas,
    valor_contratado, sistema_mortizacao,
    taxa_juros_anual, numero_registro,
    matricula_funcionario
)
SELECT
    g,
    CASE WHEN g % 4 = 0 THEN 'REGISTRADO'
         ELSE 'ELABORADO' END,
    0.033,
    2.0,
    DATE '2021-01-01' + (g % 1500),
    60,
    100000 + (g % 20) * 25000,
    CASE WHEN g % 2 = 0 THEN 'PRICE' ELSE 'SAC' END,
    7.5 + (g % 50) * 0.1,
    g,
    ((g - 1) % 150) + 1
FROM generate_series(1, 500) g;


-- =====================================================
-- 10. PROPOSTA (1000 registros)
-- =====================================================

INSERT INTO Proposta (
    id, data_abertura, valor_solicitado,
    valor_imovel_informado, prazo_desejado,
    situacao, numero_contrato, cpf_cliente,
    matricula_imovel, agencia_codigo
)
SELECT
    g,
    DATE '2022-01-01' + (g % 1400),
    80000 + (g % 30) * 10000,
    120000 + (g % 40) * 10000,
    DATE '2030-01-01' + (g % 365),
    (ARRAY[
        'Em analise', 'Aprovada', 'Reprovada',
        'Pendente', 'Contratada'
    ])[((g - 1) % 5) + 1],
    CASE WHEN g <= 500 THEN g ELSE NULL END,
    LPAD((20000000000 + g)::TEXT, 11, '0'),
    ((g - 1) % 1000) + 1,
    ((g - 1) % 30) + 1
FROM generate_series(1, 1000) g;


-- =====================================================
-- 11. AVALIACAO (1000 registros)
-- =====================================================

INSERT INTO Avaliacao (
    id, data, prazo_validade, valor_avaliado,
    parecer_tecnico, resultado,
    id_proposta, matricula_funcionario
)
SELECT
    g,
    DATE '2022-02-01' + (g % 1300),
    '180D',
    120000 + (g % 40) * 10000,
    g % 10 <> 0,
    CASE WHEN g % 10 = 0 THEN 'Reprovado'
         ELSE 'Aprovado' END,
    g,
    ((g - 1) % 150) + 1
FROM generate_series(1, 1000) g;


-- =====================================================
-- 12. ANALISE DE CREDITO (1000 registros)
-- =====================================================

INSERT INTO Analise_de_credito (
    id, limite_aprovado, data,
    taxa_mensal_aprovada, prazo_aprovado,
    prazo_validade, perc_comprometimento,
    resultado, numero_contrato,
    id_avaliacao, matricula_funcionario
)
SELECT
    g,
    80000 + (g % 30) * 10000,
    DATE '2022-03-01' + (g % 1200),
    0.5 + (g % 20) * 0.05,
    DATE '2030-01-01' + (g % 365),
    DATE '2027-01-01' + (g % 365),
    15 + (g % 30),
    g % 10 <> 0,
    ((g - 1) % 500) + 1,
    g,
    ((g - 1) % 150) + 1
FROM generate_series(1, 1000) g;


-- =====================================================
-- 13. PARCELA (30.000 registros)
-- 60 parcelas para cada contrato
-- =====================================================

INSERT INTO Parcela (
    numero, data_vencimento,
    valor_base, encargos, numero_contrato
)
SELECT
    (c.numero - 1) * 60 + p.parcela,
    c.data_assinatura + (p.parcela * INTERVAL '1 month'),
    ROUND((c.valor_contratado / 60)::NUMERIC, 2),
    ROUND(((c.valor_contratado / 60) * 0.01)::NUMERIC, 2),
    c.numero
FROM Contrato c
CROSS JOIN generate_series(1, 60) AS p(parcela);


-- =====================================================
-- 14. PAGAMENTO (10.000 registros)
-- =====================================================

INSERT INTO Pagamento (
    id, data, valor_total,
    forma_pagamento, cpf_cliente, numero_contrato
)
SELECT
    g,
    DATE '2023-01-01' + (g % 1000),
    ROUND(
        (
            SELECT p.valor_base + p.encargos
            FROM Parcela p
            WHERE p.numero = (((g - 1) % 30000) + 1)
        )::NUMERIC, 2
    ),
    CASE WHEN g % 2 = 0
         THEN 'Débito Automático'
         ELSE 'Boleto' END,
    LPAD(
        (20000000000 + (((g - 1) % 500) + 1))::TEXT,
        11, '0'
    ),
    ((g - 1) % 500) + 1
FROM generate_series(1, 10000) g;


-- =====================================================
-- 15. DISTRIBUI SE EM (10.000 registros)
-- =====================================================

INSERT INTO Distribui_Se_Em (
    id_pagamento, numero_parcela, valor_alocado
)
SELECT
    p.id,
    (((p.id - 1) % 500) * 60) + (((p.id - 1) % 60) + 1),
    p.valor_total
FROM Pagamento p;


COMMIT;

-- =====================================================
-- CONSULTA PARA CONFERIR A QUANTIDADE DE REGISTROS
-- =====================================================

SELECT 'Cartorio' AS tabela, COUNT(*) AS quantidade FROM Cartorio
UNION ALL
SELECT 'Agencia', COUNT(*) FROM Agencia
UNION ALL
SELECT 'Registro', COUNT(*) FROM Registro
UNION ALL
SELECT 'Imovel', COUNT(*) FROM Imovel
UNION ALL
SELECT 'Funcionario', COUNT(*) FROM Funcionario
UNION ALL
SELECT 'Cliente', COUNT(*) FROM Cliente
UNION ALL
SELECT 'Casa', COUNT(*) FROM Casa
UNION ALL
SELECT 'Apartamento', COUNT(*) FROM Apartamento
UNION ALL
SELECT 'Contrato', COUNT(*) FROM Contrato
UNION ALL
SELECT 'Proposta', COUNT(*) FROM Proposta
UNION ALL
SELECT 'Avaliacao', COUNT(*) FROM Avaliacao
UNION ALL
SELECT 'Analise_de_credito', COUNT(*) FROM Analise_de_credito
UNION ALL
SELECT 'Parcela', COUNT(*) FROM Parcela
UNION ALL
SELECT 'Pagamento', COUNT(*) FROM Pagamento
UNION ALL
SELECT 'Distribui_Se_Em', COUNT(*) FROM Distribui_Se_Em;
