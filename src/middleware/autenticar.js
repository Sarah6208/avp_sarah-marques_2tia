import jwt from "jsonwebtoken";
import { getJwtSecret } from "../config/jwt.js";

export default function autenticar(req, res, next) {
  const authorization = req.get("authorization") || "";
  const correspondencia = authorization.match(/^Bearer\s+(\S+)$/i);

  if (!correspondencia) {
    return res.status(401).json({ mensagem: "Token ausente ou inválido." });
  }

  try {
    const payload = jwt.verify(correspondencia[1], getJwtSecret(), {
      algorithms: ["HS256"]
    });
    const usuarioId = Number(payload.sub);

    if (!Number.isSafeInteger(usuarioId) || usuarioId <= 0) {
      return res.status(401).json({ mensagem: "Token ausente ou inválido." });
    }

    req.usuario = { id: usuarioId };
    return next();
  } catch (erro) {
    if (erro instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({ mensagem: "Token ausente ou inválido." });
    }

    return next(erro);
  }
}
