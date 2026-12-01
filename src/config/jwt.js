import jwt from "jsonwebtoken";

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET deve conter pelo menos 32 caracteres.");
  }

  return secret;
}

export function criarToken(usuarioId) {
  return jwt.sign({}, getJwtSecret(), {
    algorithm: "HS256",
    expiresIn: "1h",
    subject: String(usuarioId)
  });
}
