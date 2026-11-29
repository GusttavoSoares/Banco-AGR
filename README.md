# Banco AGR

Aplicação de gestão de financiamento imobiliário, com cadastro, consulta, edição e exclusão de dados das 15 tabelas do modelo original.

- Frontend: HTML, CSS e JavaScript.
- Backend: Node.js, usando módulos nativos.
- Banco de dados: PostgreSQL hospedado no Neon.
- Acesso ao banco: executável psql, com consultas SQL escritas à mão.

A aplicação não utiliza pacotes npm, ORM ou o driver pg. O backend serve o frontend, portanto um único comando inicia os dois.

## Requisitos

- Node.js 24 ou superior, com npm.
- Cliente psql atualizado, com libpq 13 ou superior para suportar channel binding.
- Projeto no Neon com o banco neondb e seus dados de conexão.
- Internet e navegador.

O servidor PostgreSQL fica no Neon. Não é necessário instalar ou iniciar um servidor de banco local. O cliente psql precisa estar instalado no computador que executa o backend.

## Criar as tabelas no Neon

Esta etapa é feita uma vez. Se as 15 tabelas já existem na branch e no banco usados pela aplicação, pule para a configuração do .env.

### 1. Preparar o script

Mantenha o script original em database/banco.sql, com codificação UTF-8.

Retire estas linhas, caso estejam presentes:

~~~sql
CREATE DATABASE BANCO_AGR;
\connect banco_agr
~~~

O banco utilizado agora é neondb, disponibilizado pelo Neon. O script deve começar em CREATE DOMAIN uf_brasil.

Mantenha todos os CREATE DOMAIN e CREATE TABLE originais, preservando nomes, campos, tipos, chaves e relacionamentos.

### 2. Executar no SQL Editor

1. Acesse o [painel do Neon](https://console.neon.tech).
2. Abra seu projeto e entre em SQL Editor.
3. Selecione a mesma branch dos dados de conexão da aplicação e o banco neondb.
4. Cole o script preparado, com os domínios e as tabelas.
5. Clique em Run e confira se a execução terminou sem erros.

Para listar as tabelas, execute no SQL Editor:

~~~sql
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_type = 'BASE TABLE'
ORDER BY table_name;
~~~

Confira se as 15 tabelas do modelo aparecem.

## Configurar o .env

Abra a pasta Banco AGR no VS Code. Na raiz, onde estão package.json e server.js, crie ou edite o arquivo .env:

~~~dotenv
PGHOST=ep-autumn-shape-b6xjmrlh-pooler.c-2.sa-east-1.aws.neon.tech
PGPORT=5432
PGDATABASE=neondb
PGUSER=neondb_owner
PGPASSWORD="SUA_SENHA_REAL_DA_NEON"
PGSSLMODE=require
PGCHANNELBINDING=require
PSQL_PATH=psql
PORT=3000
~~~

Substitua SUA_SENHA_REAL_DA_NEON pela senha fornecida pelo Neon.

O host, usuário e banco devem corresponder aos dados exibidos no botão Connect do seu projeto. Se usar outro projeto ou branch, atualize esses valores.

Mantenha PGSSLMODE e PGCHANNELBINDING conforme o exemplo. O backend repassa essas variáveis ao psql.

No Windows, se psql não estiver no PATH, coloque seu caminho completo em PSQL_PATH, conforme a seção abaixo.

O arquivo .env contém a senha e deve permanecer fora do Git. Mantenha esta linha no .gitignore:

~~~gitignore
.env
~~~

## Executar no Windows

Use o PowerShell no terminal do VS Code.

### 1. Instalar e conferir o Node.js

Se ainda não tiver Node, baixe o instalador Windows .msi da versão LTS no [site oficial](https://nodejs.org/en/download). Use Node 24 ou superior.

Depois da instalação, feche e abra o VS Code novamente.

Confira:

~~~powershell
node --version
npm.cmd --version
~~~

### 2. Instalar o cliente psql

Se o psql já estiver instalado, pule a instalação.

O instalador disponível em [PostgreSQL para Windows](https://www.postgresql.org/download/windows/) oferece o componente Command Line Tools, que contém o psql. Selecione esse componente durante a instalação.

O backend precisa do cliente. Não é necessário manter um servidor PostgreSQL local em execução para acessar o Neon.

### 3. Localizar o psql

Abra a pasta Banco AGR e, em seguida, Terminal > Novo Terminal.

Execute na raiz do projeto:

~~~powershell
$agrPsql = (Get-Command psql -CommandType Application -ErrorAction SilentlyContinue |
    Select-Object -First 1).Source

if (-not $agrPsql) {
    $agrPsql = Get-ChildItem "C:\Program Files\PostgreSQL" -Filter psql.exe -Recurse -ErrorAction SilentlyContinue |
        Select-Object -First 1 -ExpandProperty FullName
}

if (-not $agrPsql) {
    throw "psql.exe não encontrado. Confira a instalação de Command Line Tools."
}

$agrPsql = $agrPsql -replace '\\', '/'

$agrPsql

& $agrPsql --version
~~~

Se instalou o cliente em outro diretório e ele não foi encontrado, informe o caminho completo:

~~~powershell
$agrPsql = Read-Host "Cole o caminho completo do psql.exe, sem aspas"
& $agrPsql --version
~~~

Copie o caminho encontrado para PSQL_PATH no .env, mantendo as aspas. Use barras / no caminho.

Salve o arquivo .env com sua senha real do Neon.

### 4. Iniciar a aplicação

Com as tabelas criadas no Neon e o .env configurado, execute na raiz do projeto:

~~~powershell
npm.cmd start
~~~

Abra:

[http://localhost:3000](http://localhost:3000)

Mantenha o terminal aberto enquanto utiliza a aplicação.

## Executar no Linux

Os comandos de instalação abaixo são para Ubuntu e Debian com Bash. Em outras distribuições, instale os mesmos requisitos com o gerenciador de pacotes correspondente.

### 1. Instalar o cliente PostgreSQL e as ferramentas necessárias

~~~bash
sudo apt update
sudo apt install -y postgresql-client curl ca-certificates
~~~

Confira:

~~~bash
psql --version
~~~

O pacote postgresql-client instala o cliente usado pelo backend. O servidor do banco permanece no Neon.

### 2. Instalar o Node.js 24

Se já tiver Node 24 ou superior e npm, pule a instalação e confira as versões.

Para instalar pelo nvm:

~~~bash
export NVM_DIR="$HOME/.nvm"

curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.41.0/install.sh | bash

. "$NVM_DIR/nvm.sh"

nvm install 24
nvm use 24
nvm alias default 24

node --version
npm --version
~~~

Execute a aplicação com seu usuário, sem sudo.

### 3. Abrir o projeto e configurar o .env

Abra a pasta Banco AGR no VS Code e abra um terminal na raiz, onde estão package.json e server.js.

Use o modelo de .env da seção de configuração, com os dados do Neon.

Normalmente, basta manter:

~~~dotenv
PSQL_PATH=psql
~~~

Para descobrir o caminho completo:

~~~bash
command -v psql
~~~

Se necessário, coloque o caminho retornado em PSQL_PATH.

### 4. Iniciar a aplicação

Com as tabelas criadas no Neon e o .env configurado, execute:

~~~bash
npm start
~~~

Abra:

[http://localhost:3000](http://localhost:3000)

Mantenha o terminal aberto enquanto utiliza a aplicação.

## Conferir a conexão

Com a aplicação rodando, abra:

[http://localhost:3000/api/saude](http://localhost:3000/api/saude)

Quando a conexão estiver funcionando, a resposta será:

~~~json
{
  "ok": true,
  "banco": "neondb"
}
~~~

## Primeira utilização

As tabelas começam vazias, pois o script cria apenas a estrutura.

Cadastre uma agência e depois um cliente pela interface para testar. Os registros serão exibidos nas respectivas telas e armazenados no Neon.

## Próximas execuções

Abra um terminal na raiz do projeto e execute o comando do seu sistema.

Windows:

~~~powershell
npm.cmd start
~~~

Linux:

~~~bash
npm start
~~~

Também é possível iniciar diretamente no Windows ou Linux:

~~~bash
node --env-file=.env server.js
~~~

Não é necessário executar npm install, pois esta versão não possui dependências npm.

Depois de alterar o .env, pare a aplicação com Ctrl+C e execute o comando novamente.

Para parar a aplicação, pressione Ctrl+C. Os dados continuam armazenados no Neon.

