import { Navigate } from "react-router-dom";
import { getUsuario } from "./api";

// Só deixa entrar quem está logado (e, se informado, com o perfil certo).
// Clientes (perfil CLIENTE) não acessam o painel da empresa.
export default function RotaProtegida({
  children,
  perfis = ["PROPRIETARIO", "FUNCIONARIO"],
}) {
  const token = localStorage.getItem("token");
  const usuario = getUsuario();

  if (!token || !usuario) {
    return <Navigate to="/" replace />;
  }

  if (!perfis.includes(usuario.perfil)) {
    return <Navigate to="/Home" replace />;
  }

  return children;
}