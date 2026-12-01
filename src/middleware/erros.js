export function rotaNaoEncontrada(req, res) {
  res.status(404).json({ mensagem: "Rota não encontrada." });
}

export function tratarErro(erro, req, res, next) {
  if (res.headersSent) {
    return next(erro);
  }

  if (erro?.type === "entity.parse.failed") {
    return res.status(400).json({ mensagem: "O corpo da requisição não contém JSON válido." });
  }

  if (erro?.code === "P2002") {
    return res.status(409).json({ mensagem: "Já existe um registro com esses dados." });
  }

  if (erro?.code === "P2025") {
    return res.status(404).json({ mensagem: "Registro não encontrado." });
  }

  if (erro?.code === "P2000") {
    return res.status(400).json({ mensagem: "Um dos campos excede o tamanho permitido." });
  }

  console.error(erro);
  return res.status(500).json({ mensagem: "Erro interno do servidor." });
}
