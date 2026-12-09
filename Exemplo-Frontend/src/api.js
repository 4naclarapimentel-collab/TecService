// Usa VITE_API_URL (se definido no .env) ou automaticamente o IP/host atual na porta 3000
const host = typeof window !== "undefined" ? window.location.hostname : "localhost";
export const API_URL = import.meta.env.VITE_API_URL || `http://${host}:3000`;

// Cabeçalhos com o token do usuário logado
export function authHeaders() {
  const token = localStorage.getItem("token");

  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// Dados do usuário logado (salvos no login)
export function getUsuario() {
  try {
    return JSON.parse(localStorage.getItem("usuario"));
  } catch {
    return null;
  }
}