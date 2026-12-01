import bcrypt from "bcrypt";
import {
  buscarUsuarioPorEmail,
  criarUsuario
} from "../data/usuarios.js";
import { criarToken } from "../config/jwt.js";

const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const custoHash = 12;

function validarEmail(email) {
  return typeof email === "string"
    && email.length <= 191
    && emailValido.test(email.trim());
}

function validarCadastro(dados) {
  return dados !== null
    && typeof dados === "object"
    && !Array.isArray(dados)
    && typeof dados.nome === "string"
    && dados.nome.trim().length > 0
    && dados.nome.trim().length <= 100
    && validarEmail(dados.email)
    && typeof dados.senha === "string"
    && dados.senha.length >= 8
    && Buffer.byteLength(dados.senha, "utf8") <= 72;
}

export async function cadastrar(req, res) {
  if (!validarCadastro(req.body)) {
    return res.status(400).json({
      mensagem: "Informe nome, e-mail válido e senha de 8 a 72 bytes."
    });
  }

  const nome = req.body.nome.trim();
  const email = req.body.email.trim().toLowerCase();
  const existente = await buscarUsuarioPorEmail(email);
  if (existente) {
    return res.status(409).json({ mensagem: "Já existe uma conta com esse e-mail." });
  }

  const senhaHash = await bcrypt.hash(req.body.senha, custoHash);
  const usuario = await criarUsuario({ nome, email, senhaHash });
  const token = criarToken(usuario.id);

  return res.status(201).json({
    mensagem: "Usuário cadastrado com sucesso.",
    usuario,
    token
  });
}

export async function login(req, res) {
  const email = req.body?.email;
  const senha = req.body?.senha;

  if (!validarEmail(email) || typeof senha !== "string" || senha.length === 0) {
    return res.status(400).json({ mensagem: "Informe um e-mail válido e uma senha." });
  }

  const usuario = await buscarUsuarioPorEmail(email.trim().toLowerCase());
  if (!usuario || !(await bcrypt.compare(senha, usuario.senhaHash))) {
    return res.status(401).json({ mensagem: "E-mail ou senha inválidos." });
  }

  return res.json({
    mensagem: "Login realizado com sucesso.",
    usuario: {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      createdAt: usuario.createdAt,
      updatedAt: usuario.updatedAt
    },
    token: criarToken(usuario.id)
  });
}
