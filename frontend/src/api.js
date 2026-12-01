const TOKEN_KEY = "canis_token";
const USER_KEY = "canis_usuario";

export function getSavedSession() {
  try {
    const user = JSON.parse(localStorage.getItem(USER_KEY) || "null");
    return { token: localStorage.getItem(TOKEN_KEY), user };
  } catch {
    clearSession();
    return { token: null, user: null };
  }
}

export function saveSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export async function apiRequest(path, { token, ...options } = {}) {
  const headers = new Headers(options.headers || {});
  if (options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let response;
  try {
    response = await fetch(path, { ...options, headers });
  } catch {
    throw new Error("Não foi possível conectar à API. Verifique se o servidor está ativo.");
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = data.mensagem || (response.status >= 500
      ? "A API não está disponível. Confira se o backend está ativo e configurado."
      : "Ocorreu um erro ao processar a solicitação.");
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  return data;
}
