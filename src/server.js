import "dotenv/config";
import app from "./app.js";
import { validateEnvironment } from "./config/env.js";
import prisma from "./config/prisma.js";

async function iniciarServidor() {
  const { port } = validateEnvironment();
  await prisma.$connect();

  const server = app.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}`);
  });

  async function encerrar() {
    server.close(async () => {
      await prisma.$disconnect();
    });
  }

  process.once("SIGINT", encerrar);
  process.once("SIGTERM", encerrar);
}

iniciarServidor().catch(async (erro) => {
  console.error("Não foi possível iniciar a API:", erro.message);
  await prisma.$disconnect();
  process.exitCode = 1;
});
