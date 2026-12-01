# Catálogo de raças de cachorro

API REST em Node.js, Express e Prisma, com banco de dados MySQL.

## Requisitos

- Node.js 20 ou superior
- MySQL 8 ou compatível

## Configuração

1. Crie um banco vazio no MySQL, por exemplo `catalogo_racas`.
2. Copie `.env.example` para `.env`.
3. Edite `DATABASE_URL` com o usuário, a senha e o endereço do seu MySQL. Não use valores reais no repositório.
4. Gere um segredo aleatório com `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` e coloque-o em `JWT_SECRET` somente no `.env`.
5. Instale as dependências e crie as tabelas:

   ```sh
   npm install
   npm run prisma:generate
   npm run prisma:migrate
   ```

6. (Opcional) Insira as raças iniciais:

   ```sh
   npm run prisma:seed
   ```

7. Inicie o servidor:

   ```sh
   npm run dev
   ```

A API ficará disponível em `http://localhost:3000`. A documentação Swagger fica em `/api-docs`.

## Interface React

Com a API em execução, abra outro terminal e inicie a interface:

```sh
npm run frontend:dev
```

A interface ficará disponível em `http://localhost:5173` e encaminha as chamadas de `/auth` e `/racas` para a API local. Para gerar os arquivos de produção, use `npm run frontend:build`.

## Autenticação

Cadastre um usuário em `POST /auth/register` e faça login em `POST /auth/login`. Ambos retornam um JWT. Envie-o nas rotas protegidas no cabeçalho:

```text
Authorization: Bearer <token>
```

Listar e consultar raças são operações públicas. Criar, editar (`PATCH`) e excluir raças exigem JWT.

## Rotas

| Método | Caminho | Acesso |
|---|---|---|
| POST | `/auth/register` | Público |
| POST | `/auth/login` | Público |
| GET | `/racas` | Público |
| GET | `/racas/:id` | Público |
| POST | `/racas` | JWT |
| PATCH | `/racas/:id` | JWT |
| DELETE | `/racas/:id` | JWT |

As migrations ficam em `prisma/migrations` e devem ser mantidas no controle de versão. Nunca versione `.env`.
