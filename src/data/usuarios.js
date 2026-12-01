import prisma from "../config/prisma.js";

const usuarioPublico = {
  id: true,
  nome: true,
  email: true,
  createdAt: true,
  updatedAt: true
};

export function buscarUsuarioPorEmail(email) {
  return prisma.usuario.findUnique({ where: { email } });
}

export function criarUsuario(dados) {
  return prisma.usuario.create({
    data: dados,
    select: usuarioPublico
  });
}
