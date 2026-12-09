import { API_URL } from "../../api";
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import "./PrimeiroAcesso.css";

const formularioInicial = {
  nome: "",
  cpf: "",
  telefone: "",
  email: "",
  senha: "",
  confirmarSenha: "",
};

function PrimeiroAcesso() {
  const [form, setForm] = useState(formularioInicial);
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  const navigate = useNavigate();

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setMensagem("");
    setErro("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setMensagem("");
    setErro("");

    if (form.senha.length < 6) {
      setErro("A senha precisa ter pelo menos 6 caracteres.");
      return;
    }

    if (form.senha !== form.confirmarSenha) {
      setErro("As senhas não coincidem. Verifique e tente novamente.");
      return;
    }

    setCarregando(true);

    try {
      const { confirmarSenha, ...dados } = form;

      const response = await fetch(
       `${API_URL}/primeiro-acesso`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(dados),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Erro ao realizar o cadastro."
        );
      }

      setMensagem(
        "Administrador cadastrado com sucesso! Redirecionando para o login..."
      );

      setForm(formularioInicial);

      setTimeout(() => navigate("/"), 1500);

    } catch (error) {
      setErro(
        error.message || "Não foi possível conectar ao servidor."
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="primeiro-acesso-page">

      <section className="primeiro-acesso-shell">

        {/* PAINEL INSTITUCIONAL */}

        <aside className="primeiro-acesso-presentation">

          <div className="primeiro-acesso-decoration decoration-one" />
          <div className="primeiro-acesso-decoration decoration-two" />
          <div className="primeiro-acesso-decoration decoration-three" />

          <div className="primeiro-acesso-brand">
            <span className="brand-mini">TECSERVICE</span>
            <span className="brand-line" />
          </div>

          <div className="primeiro-acesso-copy">
            <span className="presentation-eyebrow">
              SISTEMAS & SOLUÇÕES
            </span>

            <h1>
              Gestão inteligente.
              <br />
              Segurança em
              <br />
              cada conexão.
            </h1>

            <p>
              Um ambiente desenvolvido para facilitar
              a gestão, fortalecer a organização e
              conectar soluções.
            </p>
          </div>

          <div className="presentation-footer">
            <span />
            <p>TECNOLOGIA QUE TRANSFORMA</p>
          </div>

        </aside>

        {/* PAINEL DE CADASTRO */}

        <section className="primeiro-acesso-panel">

          <div className="primeiro-acesso-form-container">

            <img
              src="/logo-tecservice.jpeg-removebg-preview.png"
              alt="TecService - Sistemas e Soluções"
              className="primeiro-acesso-logo"
            />

            <header className="primeiro-acesso-heading">
              <span className="form-eyebrow">
                PRIMEIRO ACESSO
              </span>

              <h2>Cadastro de administrador</h2>

              <p>
                Crie sua conta para gerenciar o sistema.
              </p>
            </header>

            <form
              className="primeiro-acesso-form"
              onSubmit={handleSubmit}
            >

              {erro && (
                <div className="primeiro-acesso-error" role="alert">
                  {erro}
                </div>
              )}

              {mensagem && (
                <div className="primeiro-acesso-success" role="status">
                  {mensagem}
                </div>
              )}

              <div className="primeiro-acesso-fields">

                <label className="primeiro-acesso-field field-full">
                  <span>Nome completo</span>
                  <input
                    type="text"
                    name="nome"
                    value={form.nome}
                    onChange={handleChange}
                    placeholder="Digite seu nome completo"
                    maxLength="100"
                    autoComplete="name"
                    required
                  />
                </label>

                <label className="primeiro-acesso-field">
                  <span>CPF</span>
                  <input
                    type="text"
                    name="cpf"
                    value={form.cpf}
                    onChange={handleChange}
                    placeholder="000.000.000-00"
                    maxLength="14"
                    required
                  />
                </label>

                <label className="primeiro-acesso-field">
                  <span>Telefone</span>
                  <input
                    type="tel"
                    name="telefone"
                    value={form.telefone}
                    onChange={handleChange}
                    placeholder="(00) 00000-0000"
                    maxLength="20"
                    autoComplete="tel"
                    required
                  />
                </label>

                <label className="primeiro-acesso-field field-full">
                  <span>E-mail</span>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Digite seu e-mail"
                    maxLength="100"
                    autoComplete="email"
                    required
                  />
                </label>

                <label className="primeiro-acesso-field">
                  <span>Senha</span>
                  <input
                    type="password"
                    name="senha"
                    value={form.senha}
                    onChange={handleChange}
                    placeholder="Mínimo de 6 caracteres"
                    minLength="6"
                    autoComplete="new-password"
                    required
                  />
                </label>

                <label className="primeiro-acesso-field">
                  <span>Confirmar senha</span>
                  <input
                    type="password"
                    name="confirmarSenha"
                    value={form.confirmarSenha}
                    onChange={handleChange}
                    placeholder="Repita sua senha"
                    autoComplete="new-password"
                    required
                  />
                </label>

              </div>

              <button
                type="submit"
                className="primeiro-acesso-button"
                disabled={carregando}
              >
                {carregando
                  ? "Cadastrando..."
                  : "Cadastrar administrador"}

                {!carregando && <span>→</span>}
              </button>

            </form>

            <div className="primeiro-acesso-login">
              <span>Já possui uma conta?</span>

              <Link to="/">
                Voltar para o login
              </Link>
            </div>

          </div>

        </section>

      </section>

    </main>
  );
}

export default PrimeiroAcesso;
