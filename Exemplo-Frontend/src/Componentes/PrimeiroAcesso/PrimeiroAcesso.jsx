import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import "../Login/login.css";
import "./PrimeiroAcesso.css";

const formularioInicial = {
  nome: "",
  cpf: "",
  telefone: "",
  email: "",
  senha: "",
  confirmarSenha: "",
};

// PRIMEIRO ACESSO: cria o proprietário (dono) do sistema.
// Só funciona enquanto não existe nenhum usuário cadastrado.
function PrimeiroAcesso() {
  const [form, setForm] = useState(formularioInicial);
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [liberado, setLiberado] = useState(null);

  const navigate = useNavigate();

  // Se o sistema já foi configurado, volta para o login
  useEffect(() => {
    fetch("http://localhost:3000/setup-status")
      .then((r) => r.json())
      .then((d) => {
        if (d.precisaConfigurar) {
          setLiberado(true);
        } else {
          navigate("/", { replace: true });
        }
      })
      .catch(() => setLiberado(false));
  }, [navigate]);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((prev) => ({ ...prev, [name]: value }));
    setMensagem("");
    setErro("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (form.senha !== form.confirmarSenha) {
      setErro("As senhas não coincidem. Verifique e tente novamente.");
      return;
    }

    setCarregando(true);
    setMensagem("");
    setErro("");

    try {
      const { confirmarSenha, ...dados } = form;

      const response = await fetch("http://localhost:3000/primeiro-acesso", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dados),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Erro ao realizar o cadastro.");
      }

      setMensagem("Cadastro realizado! Redirecionando para o login...");
      setForm(formularioInicial);
      setTimeout(() => navigate("/"), 1800);
    } catch (error) {
      setErro(error.message || "Não foi possível conectar ao servidor.");
    } finally {
      setCarregando(false);
    }
  }

  if (liberado === false) {
    return (
      <main className="login-page">
        <section className="cadastro-shell">
          <div className="erro-message" role="alert">
            Não foi possível conectar ao servidor.
          </div>
          <p className="register-link">
            <Link to="/" className="cadastro-voltar">
              Voltar para o login
            </Link>
          </p>
        </section>
      </main>
    );
  }

  if (liberado === null) return null;

  return (
    <main className="login-page">
      <section className="cadastro-shell">
        <img
          src="/logo-tecservice.jpeg-removebg-preview.png"
          alt="TecService - Sistemas e Soluções"
          className="login-logo"
        />

        <header className="login-heading">
          <h2>Primeiro acesso</h2>
          <p>Crie a conta do proprietário para começar a usar o sistema</p>
        </header>

        <form className="login-form" onSubmit={handleSubmit}>
          {erro && (
            <div className="erro-message" role="alert">
              {erro}
            </div>
          )}
          {mensagem && (
            <div className="cadastro-sucesso" role="status">
              ✓ {mensagem}
            </div>
          )}

          <div className="cadastro-grid">
            <label className="login-input cadastro-full">
              <input
                type="text"
                name="nome"
                value={form.nome}
                onChange={handleChange}
                placeholder="Nome completo"
                aria-label="Nome completo"
                maxLength="100"
                required
              />
            </label>

            <label className="login-input">
              <input
                type="text"
                name="cpf"
                value={form.cpf}
                onChange={handleChange}
                placeholder="CPF"
                aria-label="CPF"
                maxLength="14"
                required
              />
            </label>

            <label className="login-input">
              <input
                type="tel"
                name="telefone"
                value={form.telefone}
                onChange={handleChange}
                placeholder="Telefone"
                aria-label="Telefone"
                maxLength="20"
                required
              />
            </label>

            <label className="login-input cadastro-full">
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="E-mail"
                aria-label="E-mail"
                autoComplete="email"
                maxLength="100"
                required
              />
            </label>

            <label className="login-input">
              <input
                type="password"
                name="senha"
                value={form.senha}
                onChange={handleChange}
                placeholder="Senha"
                aria-label="Senha"
                autoComplete="new-password"
                minLength="6"
                required
              />
            </label>

            <label className="login-input">
              <input
                type="password"
                name="confirmarSenha"
                value={form.confirmarSenha}
                onChange={handleChange}
                placeholder="Confirmar senha"
                aria-label="Confirmar senha"
                autoComplete="new-password"
                required
              />
            </label>
          </div>

          <button className="btn-login" type="submit" disabled={carregando}>
            {carregando ? "Cadastrando..." : "Criar conta"}
          </button>
        </form>

        <p className="register-link">
          Já tem conta?
          <Link to="/" className="cadastro-voltar">
            Voltar para o login
          </Link>
        </p>
      </section>
    </main>
  );
}

export default PrimeiroAcesso;