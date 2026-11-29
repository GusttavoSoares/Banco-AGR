# Banco AGR

Aplicação de gestão de financiamento imobiliário, com cadastro, consulta, edição e exclusão de dados das 15 tabelas do modelo original.

- Frontend: HTML, CSS e JavaScript.
- Backend: Node.js, usando seus módulos nativos.
- Banco de dados: PostgreSQL.
- Acesso ao banco: executável psql, com consultas SQL escritas à mão.

A aplicação não utiliza pacotes npm, ORM ou o driver pg. O backend também serve o frontend, portanto um único comando inicia os dois.

## Requisitos

- Node.js 24 ou superior, com npm.
- PostgreSQL instalado e em execução.
- Cliente psql instalado.
- Navegador.

A instalação das ferramentas e a criação do banco são feitas uma vez. Nas próximas utilizações, basta iniciar a aplicação com o PostgreSQL funcionando.

## Estrutura do projeto

~~~text
Banco AGR/
├── database/
│   └── banco.sql
├── public/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── .env
├── .gitignore
├── package.json
├── banco.js
├── consultas.js
├── modelo.js
├── server.js
└── README.md
~~~

O arquivo .env é uma configuração local. Mantenha-o no .gitignore para não enviar a senha ao Git.

## Preparar o script do banco

Salve o script SQL original em database/banco.sql, com codificação UTF-8.

As primeiras linhas devem ser:

~~~sql
CREATE DATABASE BANCO_AGR;

\connect banco_agr
~~~

Depois dessas linhas, mantenha todos os CREATE DOMAIN e CREATE TABLE do script original.

A linha \connect banco_agr é um comando do psql que muda a conexão para o banco recém-criado. Ela não altera as definições das tabelas.

O banco será acessado pelo nome banco_agr, pois o PostgreSQL converte nomes sem aspas para letras minúsculas.

Este script deve ser executado pelo psql, conforme os comandos abaixo. Execute a criação inicial uma vez e avance apenas quando ela terminar sem erros.

## Executar no Windows

Use o PowerShell no terminal do VS Code.

### 1. Instalar e conferir o Node.js

Se ainda não tiver Node, baixe o instalador Windows .msi da versão LTS no [site oficial](https://nodejs.org/en/download). Use Node 24 ou superior.

Após a instalação, feche e abra o VS Code novamente.

Confira:

~~~powershell
node --version
npm.cmd --version
~~~

### 2. Instalar o PostgreSQL

Baixe o instalador em [PostgreSQL para Windows](https://www.postgresql.org/download/windows/).

Durante a instalação:

- Mantenha o diretório padrão.
- Selecione PostgreSQL Server e Command Line Tools. O pgAdmin é opcional para esta aplicação.
- Defina e guarde a senha do usuário postgres.
- Mantenha a porta 5432.
- Finalize a instalação. O Stack Builder é opcional.

### 3. Abrir o projeto e localizar o psql

No VS Code, abra Arquivo > Abrir Pasta e selecione Banco AGR.

Abra Terminal > Novo Terminal. Execute os próximos comandos na raiz do projeto, onde estão package.json e server.js.

Localize o psql:

~~~powershell
$agrPsql = (Get-Command psql -CommandType Application -ErrorAction SilentlyContinue |
    Select-Object -First 1).Source

if (-not $agrPsql) {
    $agrPsql = Get-ChildItem "C:\Program Files\PostgreSQL" -Filter psql.exe -Recurse -ErrorAction SilentlyContinue |
        Select-Object -First 1 -ExpandProperty FullName
}

if (-not $agrPsql) {
    throw "psql.exe não encontrado. Confira se instalou Command Line Tools e o diretório escolhido na instalação."
}

$agrPsql = $agrPsql -replace '\\', '/'

$agrPsql

& $agrPsql --version
~~~

Guarde o caminho exibido: ele será usado no .env. Continue no mesmo terminal para que a variável $agrPsql permaneça disponível.

Se instalou o PostgreSQL em outro diretório e ele não foi encontrado, informe o caminho completo:

~~~powershell
$agrPsql = Read-Host "Cole o caminho completo do psql.exe, sem aspas"
~~~

### 4. Criar o banco e as tabelas

Com o PostgreSQL funcionando e o arquivo database/banco.sql preparado, execute:

~~~powershell
$env:PGCLIENTENCODING = "UTF8"

& $agrPsql -X -h localhost -p 5432 -U postgres -d postgres -v ON_ERROR_STOP=1 -f ".\database\banco.sql"
~~~

Digite a senha definida na instalação do PostgreSQL quando ela for solicitada. Os caracteres da senha não aparecem enquanto você digita.

Devem aparecer mensagens CREATE DATABASE, CREATE DOMAIN e CREATE TABLE.

Após terminar sem erros, confira as tabelas:

~~~powershell
& $agrPsql -h localhost -p 5432 -U postgres -d banco_agr -c "\dt"
~~~

O resultado deve listar 15 tabelas.

### 5. Configurar o .env

Crie ou edite o arquivo .env na raiz do projeto:

~~~dotenv
PGHOST=localhost
PGPORT=5432
PGDATABASE=banco_agr
PGUSER=postgres
PGPASSWORD="SUA_SENHA_DO_POSTGRES"
PSQL_PATH="CAMINHO_COMPLETO_DO_PSQL"
PORT=3000
~~~

Substitua SUA_SENHA_DO_POSTGRES pela senha do PostgreSQL.

Em CAMINHO_COMPLETO_DO_PSQL, cole o caminho exibido no passo 3. Mantenha as aspas. Prefira o caminho com barras /, conforme exibido pelo comando.

Salve o arquivo.

### 6. Iniciar a aplicação

Na raiz do projeto, execute:

~~~powershell
npm.cmd start
~~~

Quando aparecer a mensagem de que a aplicação está disponível, abra:

[http://localhost:3000](http://localhost:3000)

Mantenha o terminal aberto enquanto utiliza a aplicação.

## Executar no Linux

Os comandos de instalação abaixo são para Ubuntu e Debian com Bash. Em outras distribuições, instale os mesmos requisitos com o gerenciador de pacotes correspondente.

### 1. Instalar o PostgreSQL e as ferramentas necessárias

~~~bash
sudo apt update
sudo apt install -y postgresql postgresql-client curl ca-certificates
~~~

### 2. Instalar o Node.js 24

Se já tiver Node 24 ou superior e npm, pule a instalação e confira as versões.

Para instalar usando o nvm:

~~~bash
curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.41.0/install.sh | bash

export NVM_DIR="$HOME/.nvm"
. "$NVM_DIR/nvm.sh"

nvm install 24
nvm use 24
nvm alias default 24

node --version
npm --version
~~~

O nvm instala o Node para seu usuário. Os comandos da aplicação devem ser executados com esse mesmo usuário, sem sudo.

### 3. Iniciar o PostgreSQL

~~~bash
sudo systemctl enable --now postgresql
~~~

Se estiver em um ambiente sem systemd e o comando anterior não funcionar, inicie pelo comando:

~~~bash
sudo service postgresql start
~~~

### 4. Definir a senha do usuário postgres

Em uma instalação nova do Ubuntu/Debian, entre no PostgreSQL com:

~~~bash
sudo -u postgres psql -d postgres
~~~

Dentro do psql, execute:

~~~text
\password postgres
~~~

Digite a nova senha duas vezes e guarde-a para configurar o .env.

Saia do psql:

~~~text
\q
~~~

Se o usuário postgres já tem uma senha que você conhece, reutilize essa senha e pule esta etapa.

### 5. Abrir o projeto e criar o banco

Abra a pasta Banco AGR no VS Code e abra um terminal na raiz do projeto, onde estão package.json e server.js.

Confira o cliente PostgreSQL:

~~~bash
psql --version
~~~

Com o arquivo database/banco.sql preparado, execute:

~~~bash
export PGCLIENTENCODING=UTF8

psql -X -h localhost -p 5432 -U postgres -d postgres -v ON_ERROR_STOP=1 -f "./database/banco.sql"
~~~

Quando solicitado, informe a senha do PostgreSQL definida na etapa anterior.

Após a criação terminar sem erros, confira as tabelas:

~~~bash
psql -h localhost -p 5432 -U postgres -d banco_agr -c '\dt'
~~~

O resultado deve listar 15 tabelas.

### 6. Configurar o .env

Crie ou edite o arquivo .env na raiz do projeto:

~~~dotenv
PGHOST=localhost
PGPORT=5432
PGDATABASE=banco_agr
PGUSER=postgres
PGPASSWORD="SUA_SENHA_DO_POSTGRES"
PSQL_PATH=psql
PORT=3000
~~~

Substitua SUA_SENHA_DO_POSTGRES pela senha definida anteriormente e salve.

No Linux, psql normalmente fica disponível no PATH. Para descobrir o caminho completo:

~~~bash
command -v psql
~~~

Se precisar, coloque o caminho retornado em PSQL_PATH.

### 7. Iniciar a aplicação

Na raiz do projeto, execute:

~~~bash
npm start
~~~

Abra:

[http://localhost:3000](http://localhost:3000)

Mantenha o terminal aberto enquanto utiliza a aplicação.

## Conferir a conexão com o banco

Com a aplicação rodando, abra:

[http://localhost:3000/api/saude](http://localhost:3000/api/saude)

Quando a conexão estiver funcionando, a resposta será semelhante a:

~~~json
{
  "ok": true,
  "banco": "banco_agr"
}
~~~

## Primeira utilização

As tabelas começam vazias, pois o script cria apenas a estrutura.

Para testar, cadastre uma agência e depois um cliente pela interface. Os registros serão exibidos nas respectivas telas.

Os códigos e identificadores são informados nos formulários, conforme as chaves do script original. Cadastre os registros referenciados antes dos que dependem deles: por exemplo, o imóvel antes da casa ou do apartamento.

## Próximas execuções

Mantenha o PostgreSQL funcionando, abra um terminal na raiz do projeto e execute apenas o comando do seu sistema.

Windows:

~~~powershell
npm.cmd start
~~~

Linux:

~~~bash
npm start
~~~

Não é necessário executar npm install nesta versão, pois o projeto não possui dependências npm.

Para parar o servidor da aplicação, pressione Ctrl+C no terminal. Isso não apaga os dados do PostgreSQL.

## Problemas comuns

| Problema | Como resolver |
| --- | --- |
| node ou npm não encontrado | Instale Node 24 ou superior e reabra o terminal. No Linux com nvm, confira se ele foi carregado no shell. |
| psql não encontrado pela aplicação | Confira PSQL_PATH no .env. No Windows, use o caminho completo do psql.exe. |
| Falha de autenticação | Confira PGUSER e PGPASSWORD no .env e use a senha do PostgreSQL. |
| Conexão recusada | Confira se o serviço PostgreSQL está funcionando e se a porta é a mesma configurada em PGPORT. |
| Banco banco_agr não existe | Execute a criação inicial com o script SQL. |
| Banco banco_agr já existe | Não execute novamente o script completo. Confira se as 15 tabelas já existem antes de iniciar a aplicação. |
| Tabela não existe | Confira se executou os domínios e as tabelas dentro de banco_agr e se o .env aponta para esse banco. |
| Porta 3000 ocupada | Pare outra execução da aplicação ou altere PORT no .env e abra a nova porta no navegador. |
| Listas vazias | Cadastre os primeiros registros pela aplicação. O script não insere dados de exemplo. |

## Referências

- [Node.js](https://nodejs.org/en/download)
- [nvm](https://github.com/nvm-sh/nvm)
- [PostgreSQL no Windows](https://www.postgresql.org/download/windows/)
- [Instalação no Windows com EDB](https://www.enterprisedb.com/docs/supported-open-source/postgresql/installing/windows/)
- [PostgreSQL no Ubuntu](https://www.postgresql.org/download/linux/ubuntu/)
- [PostgreSQL no Debian](https://www.postgresql.org/download/linux/debian/)
- [Documentação do psql](https://www.postgresql.org/docs/current/app-psql.html)