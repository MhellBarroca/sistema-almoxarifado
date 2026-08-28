# Sistema de Gestão de Almoxarifado

Aplicação Fullstack para controle de empréstimo de notebooks, multímetros e
kits de robótica de um almoxarifado escolar.

**Stack:** MySQL + Node.js/Express (API) + Next.js (front-end)

## Estrutura do projeto
almoxarifado/
├── backend/ API em Node.js + Express
│ ├── database.sql Script de criação do banco
│ ├── rotas.http Coleção de testes das rotas (REST Client)
│ └── src/
│ ├── db/pool.js conexão com o MySQL
│ ├── controllers/ regras de negócio
│ ├── routes/ definição das rotas
│ ├── middlewares/ tratamento de erros
│ └── server.js ponto de entrada
└── frontend/ Aplicação Next.js
└── src/
├── app/
│ ├── page.js Dashboard
│ ├── alunos/page.js
│ ├── equipamentos/page.js
│ └── emprestimos/page.js
├── components/NavBar.jsx
└── lib/api.js cliente HTTP centralizado


## Pré-requisitos

- [Node.js](https://nodejs.org) (v18 ou superior)
- [MySQL](https://dev.mysql.com/downloads/installer/) (Server + Workbench)

## Como rodar

### 1. Banco de dados (MySQL)

Abra o MySQL Workbench (ou outro cliente MySQL) e execute o script:

```bash
mysql -u root -p < backend/database.sql
```

Isso cria o banco `almoxarifado`, as tabelas (`alunos`, `equipamentos`,
`emprestimos`) e insere alguns dados de exemplo.

### 2. Back-end (API)

```bash
cd backend
npm install
```

Crie um arquivo `.env` dentro de `backend` com o seguinte conteúdo,
ajustando a senha para a sua senha real do MySQL:

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=sua_senha_aqui
DB_NAME=almoxarifado
PORT=3001


Depois rode:

```bash
node src/server.js
```

A API sobe em `http://localhost:3001`.

### 3. Front-end (Next.js)

Em outro terminal:

```bash
cd frontend
npm install
```

Crie um arquivo `.env.local` dentro de `frontend`:

NEXT_PUBLIC_API_URL=http://localhost:3001/api


Depois rode:

```bash
npm run dev
```

A aplicação sobe em `http://localhost:3000`.

**Importante:** o backend e o frontend precisam estar rodando **ao mesmo
tempo**, em terminais separados, para o sistema funcionar.

## Regras de negócio implementadas

- **Nunca emprestar equipamento indisponível** — o `POST /api/emprestimos`
  roda dentro de uma transação com `SELECT ... FOR UPDATE`, travando a
  linha do equipamento antes de checar o status (evita condição de corrida
  entre requisições simultâneas).
- **Um aluno só pode ter um empréstimo ativo por vez** — bloqueia também o
  caso de um aluno com item em atraso tentar pegar outro equipamento.
- **Data limite de devolução não pode estar no passado.**
- **Nunca apagar histórico** — a devolução (`PUT /api/emprestimos/:id/devolucao`)
  sempre faz `UPDATE`, nunca `DELETE`. Empréstimos antigos continuam na
  tabela com `status = 'devolvido'`.
- **Devolução com defeito** — ao devolver, é possível marcar
  `com_defeito: true`, o que envia o equipamento para manutenção em vez de
  disponível, e registrar uma `observacao`.
- **Dashboard com atrasados** — `GET /api/emprestimos/atrasados` filtra
  `status = 'ativo' AND data_limite_devolucao < NOW()` direto no banco.

## Testando a API

O arquivo `backend/rotas.http` contém uma coleção completa de testes,
pronta para ser usada com a extensão **REST Client** do VS Code.
