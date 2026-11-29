# Banco AGR

Aplicação de crédito imobiliário baseada nos RF1 a RF25 da especificação do trabalho prático. Frontend com HTML, CSS e JavaScript, backend em MVC com Node.js nativo e PostgreSQL no Neon.

Não usa Express, ORM, driver `pg` ou dependências npm. As consultas SQL são escritas à mão nos arquivos `cadastros_sql.js`, `relatorios_sql.js` e `sistema_sql.js`. O backend executa o programa `psql` e também serve as páginas.

## O que vem na pasta

| Caminho | Conteúdo |
| --- | --- |
| `server.js` | Inicia o servidor |
| `src/routes/router.js` | Rotas da aplicação e da API |
| `src/controllers/` | Controllers de cadastros, relatórios, sistema e páginas |
| `src/models/` | Regras das operações e acesso aos dados |
| `src/models/sql/` | SQL escrito à mão, com nomes terminados em `_sql.js` |
| `src/config/database.js` | Executa o psql com as variáveis do .env |
| `src/views/layout.html` | Menu e estrutura comum |
| `src/views/pages/` | Páginas separadas por área |
| `public/js/` | Módulos da interface, formulários e relatórios |
| `public/css/` | Estilo da aplicação |
| `database/banco.sql` | Cria as 16 tabelas e todas as regras em um banco vazio |
| `database/recriar.sql` | Apaga as tabelas do modelo AGR e cria o modelo atualizado completo |
| `database/dados_demo.sql` | Dados fictícios opcionais para demonstração |
| `docs/REQUISITOS.md` | Correspondência dos 25 requisitos com as telas e os testes |
| `docs/ALTERACOES_BANCO.md` | Alterações necessárias em relação ao seu SQL original |
| `tests/` | Testes com Node nativo |

Os arquivos `database/estrutura.sql` e `database/regras.sql` são os componentes usados para montar os dois scripts completos. Você não precisa executá-los separadamente.

## Requisitos

- Node.js 24 ou superior, com npm.
- Cliente PostgreSQL `psql` atualizado. Para `PGCHANNELBINDING=require`, use libpq/psql 13 ou superior.
- Projeto e banco no Neon, conexão com a internet e navegador.

O banco fica no Neon. A aplicação precisa do cliente psql no seu computador; não precisa de um servidor PostgreSQL local em execução.

## 1. Preparar o Node e o psql

### Windows — PowerShell

Se ainda não instalou o Node, use o instalador LTS do [site oficial](https://nodejs.org/en/download), ou o Windows Package Manager:

~~~powershell
winget install --id OpenJS.NodeJS.LTS -e
~~~

Feche e abra o VS Code depois da instalação. Confira:

~~~powershell
node --version
npm.cmd --version
~~~

Se instalou o Node 26 pelo fnm e ele não for reconhecido neste terminal:

~~~powershell
$env:Path += ";" + [Environment]::GetEnvironmentVariable("Path", "User")
$env:Path += ";" + [Environment]::GetEnvironmentVariable("Path", "Machine")
fnm env --use-on-cd --shell powershell | Out-String | Invoke-Expression
fnm use 26
node --version
~~~

Para obter o psql, use a instalação do PostgreSQL com as Command Line Tools: [PostgreSQL para Windows](https://www.postgresql.org/download/windows/). Se você já conseguiu conectar ao Neon pelo psql, reutilize essa instalação.

Para localizar o executável:

~~~powershell
$agrPsql = (Get-Command psql -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1).Source
if (-not $agrPsql) {
    $agrPsql = Get-ChildItem "C:\Program Files\PostgreSQL" -Filter psql.exe -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty FullName
}
if (-not $agrPsql) { throw "psql não encontrado. Instale as Command Line Tools ou informe o caminho da sua instalação." }
$agrPsql = $agrPsql -replace '\\', '/'
$agrPsql
& $agrPsql --version
~~~

Guarde o caminho exibido para o `.env`.

### Linux — Ubuntu/Debian com Bash

Instale o cliente PostgreSQL:

~~~bash
sudo apt update
sudo apt install -y postgresql-client curl ca-certificates
~~~

Se já tiver Node 24 ou superior, pule a instalação. Para instalar Node 24 usando nvm:

~~~bash
curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.41.0/install.sh | bash
export NVM_DIR="$HOME/.nvm"
. "$NVM_DIR/nvm.sh"
nvm install 24
nvm use 24
nvm alias default 24
~~~

Confira:

~~~bash
node --version
npm --version
psql --version
command -v psql
~~~

Em outras distribuições, instale os mesmos requisitos com o gerenciador de pacotes correspondente. Execute a aplicação com seu usuário, sem sudo.

## 2. Abrir a pasta e configurar o .env

Extraia o ZIP e abra a pasta **Banco AGR** no VS Code. O terminal deve estar na pasta que contém `package.json` e `server.js`.

Windows:

~~~powershell
Copy-Item .env.example .env
~~~

Linux:

~~~bash
cp .env.example .env
~~~

Se já tem um `.env` funcionando, mantenha seu arquivo. Não execute a cópia acima sobre ele.

Preencha o `.env` com as informações da conexão do seu projeto Neon:

~~~dotenv
PGHOST=SEU_HOST_DA_NEON
PGPORT=5432
PGDATABASE=neondb
PGUSER=neondb_owner
PGPASSWORD="SUA_SENHA_REAL_DA_NEON"
PGSSLMODE=require
PGCHANNELBINDING=require
PSQL_PATH=psql
PORT=3000
~~~

No Windows, se psql não estiver no PATH, substitua PSQL_PATH pelo caminho completo encontrado antes, por exemplo:

~~~dotenv
PSQL_PATH="C:/Program Files/PostgreSQL/17/bin/psql.exe"
~~~

O número da pasta depende da versão instalada no seu computador. Use seu caminho real. Não coloque aspas extras dentro da senha. O `.env` está no `.gitignore` e não deve ser enviado ao Git.

## 3. Construir o banco no Neon

Pare a aplicação, se estiver aberta. No painel do Neon, abra o **SQL Editor** e selecione a branch e o banco usados no seu `.env`.

Escolha **um** dos scripts:

- **Banco vazio:** abra `database/banco.sql`, copie todo o conteúdo no SQL Editor e execute.
- **Reconstruir suas tabelas originais:** abra `database/recriar.sql`, copie todo o conteúdo no SQL Editor e execute. **Este script apaga os registros das tabelas AGR e recria o modelo.** Faça uma cópia dos dados que quiser manter antes de executá-lo.

Os dois scripts já contêm as tabelas, domínios, funções e gatilhos. Não execute banco.sql depois de recriar.sql. Não execute CREATE DATABASE no Neon. Nenhum desses scripts é executado automaticamente pelo servidor Node.

O modelo possui as 15 tabelas originais ajustadas e a nova tabela `Participa`. Não inclui tabelas de login, auditoria ou outras entidades adicionais.

Confira no SQL Editor:

~~~sql
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
ORDER BY table_name;
~~~

Em um banco dedicado a este projeto, o resultado deve conter 16 tabelas.

Opcionalmente, execute `database/dados_demo.sql` uma vez para carregar dados fictícios. Eles mostram titular e coproponente de agências diferentes, análises e avaliações anteriores, contrato assinado, pagamento parcial, parcelas em atraso e pendências de tramitação.

## 4. Iniciar o front e o back

Na raiz do projeto, use o comando do seu sistema.

Windows:

~~~powershell
npm.cmd start
~~~

Linux:

~~~bash
npm start
~~~

Ou, em qualquer sistema:

~~~text
node --env-file=.env server.js
~~~

Não precisa executar npm install. Abra [http://localhost:3000](http://localhost:3000). Mantenha o terminal aberto. Para parar, pressione Ctrl+C.

Confira a conexão em [http://localhost:3000/api/saude](http://localhost:3000/api/saude). A resposta deve indicar `ok: true` e o banco `neondb`. Se a conexão funcionar, mas as telas informarem tabela ou coluna inexistente, confira se executou o script atualizado na mesma branch e no mesmo banco do `.env`.

## 5. Usar a aplicação

Sem os dados demonstrativos, comece cadastrando:

1. Agências, cartórios, funcionários e clientes.
2. Imóveis, escolhendo casa ou apartamento e preenchendo seus dados específicos.
3. Propostas, com exatamente um titular e, se necessário, coproponentes.
4. Avaliações e análises de crédito para a proposta.
5. Aprovação da proposta e criação do contrato, selecionando análise aprovada e avaliação apta e vigentes.
6. Assinatura, registro em cartório e pagamentos com suas alocações.

Os IDs/códigos/matrículas são informados por você e precisam ser únicos. CPF deve ser informado sem pontuação. Prazos de financiamento são quantidades de meses; validade é uma data.

O contrato usa o prazo e a taxa mensal da análise selecionada. O cronograma mensal PRICE ou SAC é gerado na criação, a partir do primeiro vencimento. Informe esse vencimento ao criar um contrato. Depois, as condições financeiras ficam fixas; você pode atualizar a situação formal, a assinatura e o funcionário responsável.

Na tela de parcelas, é possível lançar encargos antes de a parcela receber pagamentos. O valor-base, o vencimento e a numeração ficam fixos. Um pagamento deve ser de um participante e ter alocações cuja soma corresponda exatamente ao valor pago.

Use **Detalhes** na proposta para ver os participantes, análises, avaliações e documentos selecionados. Nos detalhes do contrato estão as condições aprovadas e um link para o extrato. Os relatórios ficam no menu lateral.

## Cálculos e histórico

Valores monetários usam NUMERIC(16,2). A taxa anual equivalente é calculada a partir da taxa mensal: `((1 + taxa_mensal/100)^12 - 1) * 100`.

Para este mini-mundo, a mora é simples por dia civil sobre o saldo-base ainda aberto da parcela. A multa é aplicada uma vez após o vencimento. Os pagamentos quitam primeiro os acréscimos de atraso e depois o saldo-base. A última prestação ajusta diferenças de arredondamento da amortização.

Análises e avaliações anteriores são preservadas. Para registrar uma nova decisão, cadastre outro evento. Participantes e imóvel da proposta ficam bloqueados após assinatura. Assinatura e registro são informações separadas; o estado financeiro é calculado pelos saldos na data de referência.

## Testes

Testes de validação, HTTP, MVC e entrega das páginas, sem precisar de banco:

~~~text
npm test
~~~

No Windows, use `npm.cmd test`.

Para testar os 25 requisitos com PostgreSQL real e o psql, usando as credenciais do `.env`:

~~~text
npm run test:banco
~~~

No Windows, use `npm.cmd run test:banco`. O usuário precisa poder criar schemas no banco. O teste cria um schema com nome exclusivo, monta o modelo, executa os fluxos pela API e remove apenas esse schema ao terminar. Ele não usa recriar.sql sobre suas tabelas da aplicação.

As verificações e os caminhos de cada RF estão em `docs/REQUISITOS.md`. Nenhum acesso ao seu banco Neon foi feito durante a preparação deste pacote.
