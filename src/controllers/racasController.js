import {
  atualizarRaca,
  buscarRacaPorId,
  criarRaca,
  excluirRaca,
  listarRacas
} from "../data/racas.js";

const limites = {
  nome: 191,
  origem: 191,
  porte: 191,
  temperamento: 191
};

function validarDados(dados, parcial = false) {
  if (dados === null || typeof dados !== "object" || Array.isArray(dados)) {
    return false;
  }

  const campos = Object.keys(dados);
  if ((parcial && campos.length === 0) || campos.length === 0) {
    return false;
  }

  return campos.every((campo) =>
    Object.hasOwn(limites, campo)
    && typeof dados[campo] === "string"
    && dados[campo].trim().length > 0
    && dados[campo].trim().length <= limites[campo]
  ) && (parcial || Object.keys(limites).every((campo) => campos.includes(campo)));
}

function obterId(req, res) {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0) {
    res.status(400).json({ mensagem: "O ID deve ser um número inteiro positivo." });
    return null;
  }

  return id;
}

function limparDados(dados) {
  return Object.fromEntries(
    Object.entries(dados).map(([campo, valor]) => [campo, valor.trim()])
  );
}

export async function listar(req, res) {
  res.json(await listarRacas());
}

export async function buscarPorId(req, res) {
  const id = obterId(req, res);
  if (id === null) return;

  const raca = await buscarRacaPorId(id);
  if (!raca) {
    return res.status(404).json({ mensagem: "Raça não encontrada." });
  }

  return res.json(raca);
}

export async function criar(req, res) {
  if (!validarDados(req.body)) {
    return res.status(400).json({
      mensagem: "Informe nome, origem, porte e temperamento com valores válidos."
    });
  }

  const raca = await criarRaca(limparDados(req.body));
  return res.status(201).json({ mensagem: "Raça cadastrada com sucesso.", raca });
}

export async function atualizar(req, res) {
  const id = obterId(req, res);
  if (id === null) return;

  if (!validarDados(req.body, true)) {
    return res.status(400).json({
      mensagem: "Informe pelo menos um campo válido para atualização."
    });
  }

  const existente = await buscarRacaPorId(id);
  if (!existente) {
    return res.status(404).json({ mensagem: "Raça não encontrada." });
  }

  const raca = await atualizarRaca(id, limparDados(req.body));
  return res.json({ mensagem: "Raça atualizada com sucesso.", raca });
}

export async function excluir(req, res) {
  const id = obterId(req, res);
  if (id === null) return;

  const existente = await buscarRacaPorId(id);
  if (!existente) {
    return res.status(404).json({ mensagem: "Raça não encontrada." });
  }

  await excluirRaca(id);
  return res.json({ mensagem: "Raça excluída com sucesso." });
}
