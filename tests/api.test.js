import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import jwt from "jsonwebtoken";

process.env.JWT_SECRET = "test-only-secret-that-is-long-enough-32";

const { default: app } = await import("../src/app.js");
let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  server.closeAllConnections();
  await new Promise((resolve, reject) => {
    server.close((erro) => erro ? reject(erro) : resolve());
  });
});

async function requisitar(caminho, options = {}) {
  const resposta = await fetch(`${baseUrl}${caminho}`, options);
  return { status: resposta.status, body: await resposta.json() };
}

test("bloqueia alterações sem JWT", async () => {
  const resposta = await requisitar("/racas", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({})
  });

  assert.equal(resposta.status, 401);
});

test("rejeita token inválido", async () => {
  const resposta = await requisitar("/racas/1", {
    method: "DELETE",
    headers: { authorization: "Bearer token-invalido" }
  });

  assert.equal(resposta.status, 401);
});

test("valida dados de raça antes de acessar o banco", async () => {
  const token = jwt.sign({}, process.env.JWT_SECRET, {
    algorithm: "HS256",
    subject: "1",
    expiresIn: "1h"
  });
  const resposta = await requisitar("/racas", {
    method: "POST",
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json"
    },
    body: JSON.stringify({ nome: "" })
  });

  assert.equal(resposta.status, 400);
});

test("valida cadastro e login sem consultar o banco", async () => {
  const cadastro = await requisitar("/auth/register", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ nome: "A", email: "invalido", senha: "curta" })
  });
  const login = await requisitar("/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({})
  });

  assert.equal(cadastro.status, 400);
  assert.equal(login.status, 400);
});
