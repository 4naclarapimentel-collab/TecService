// Utilitários para falar com o backend
export const API_URL = "http://localhost:3000";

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