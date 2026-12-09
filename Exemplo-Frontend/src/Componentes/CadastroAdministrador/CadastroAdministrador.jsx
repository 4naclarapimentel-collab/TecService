
import React, { useState } from "react";
import { authHeaders } from "../../api";
import { Link } from "react-router-dom";
import "./CadastroAdministrador.css";

function CadastroAdministrador() {
  const formularioInicial = {
    perfil: "",
    nome: "",
    cpf: "",
    telefone: "",
    email: "",
    senha: "",
    confirmarSenha: "",
  };

  const [form, setForm] = useState(formularioInicial);
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirmacao, setMostrarConfirmacao] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setMensagem("");
    setErro("");
  }

  function limparFormulario() {
    setForm(formularioInicial);
    setMensagem("");
    setErro("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setMensagem("");
    setErro("");

    if (form.senha !== form.confirmarSenha) {
      setErro("As senhas não coincidem.");
      return;
    }

    if (form.senha.length < 6) {
      setErro("A senha precisa ter pelo menos 6 caracteres.");
      return;
    }

    setCarregando(true);

    try {
      const { confirmarSenha, ...dadosAdministrador } = form;

      const response = await fetch("http://localhost:3000/usuarios", {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(dadosAdministrador),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Erro ao cadastrar administrador."
        );
      }

      setMensagem("Administrador cadastrado com sucesso!");
      setForm(formularioInicial);

    } catch (error) {
      setErro(
        error.message || "Não foi possível cadastrar o administrador."
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="admin-page">

      <section className="admin-shell">

        {/* PAINEL INSTITUCIONAL */}

        <aside className="admin-presentation">

          <div className="admin-presentation-content">

            <span className="admin-overline">
              TECSERVICE · SISTEMAS & SOLUÇÕES
            </span>

            <h1>
              Gestão inteligente,
              <br />
              feita para conectar.
            </h1>

            <p>
              Organize sua equipe, gerencie acessos e
              mantenha sua empresa sempre em boas mãos.
            </p>

            <div className="admin-decoration-line">
              <span />
            </div>

          </div>

          <div className="admin-abstract-shape admin-shape-one" />
          <div className="admin-abstract-shape admin-shape-two" />
          <div className="admin-abstract-shape admin-shape-three" />

          <div className="admin-presentation-footer">
            TECNOLOGIA · GESTÃO · CONFIANÇA
          </div>

        </aside>

        {/* PAINEL DO FORMULÁRIO */}

        <section className="admin-form-panel">

          <div className="admin-form-content">

            <img
              src="/logo-tecservice.jpeg-removebg-preview.png"
              alt="TecService - Sistemas e Soluções"
              className="admin-logo"
            />

            <header className="admin-heading">
              <h2>Criar conta administrativa</h2>
              <p>
                Preencha os dados para cadastrar um novo usuário.
              </p>
            </header>

            <form
              className="admin-form"
              onSubmit={handleSubmit}
            >

              <div className="admin-fields">

                <label className="admin-field admin-field-full">
                  <span>Nome completo</span>

                  <input
                    type="text"
                    name="nome"
                    value={form.nome}
                    onChange={handleChange}
                    placeholder="Digite o nome completo"
                    maxLength="100"
                    required
                  />
                </label>

                <label className="admin-field">
                  <span>Perfil de acesso</span>

                  <select
                    name="perfil"
                    value={form.perfil}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Selecione</option>
                    <option value="PROPRIETARIO">
                      Proprietário
                    </option>
                    <option value="FUNCIONARIO">
                      Funcionário
                    </option>
                    <option value="CLIENTE">
                      Cliente
                    </option>
                  </select>
                </label>

                <label className="admin-field">
                  <span>CPF</span>

                  <input
                    type="text"
                    name="cpf"
                    value={form.cpf}
                    onChange={handleChange}
                    placeholder="Digite o CPF"
                    maxLength="14"
                    required
                  />
                </label>

                <label className="admin-field">
                  <span>Telefone</span>

                  <input
                    type="tel"
                    name="telefone"
                    value={form.telefone}
                    onChange={handleChange}
                    placeholder="(00) 00000-0000"
                    maxLength="20"
                    required
                  />
                </label>

                <label className="admin-field">
                  <span>E-mail</span>

                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Digite seu e-mail"
                    maxLength="100"
                    required
                  />
                </label>

                <label className="admin-field">
                  <span>Senha</span>

                  <div className="admin-password">
                    <input
                      type={mostrarSenha ? "text" : "password"}
                      name="senha"
                      value={form.senha}
                      onChange={handleChange}
                      placeholder="Mínimo de 6 caracteres"
                      maxLength="255"
                      required
                    />

                    <button
                      type="button"
                      onClick={() => setMostrarSenha(!mostrarSenha)}
                      aria-label="Alternar visibilidade da senha"
                    >
                      {mostrarSenha ? "Ocultar" : "Mostrar"}
                    </button>
                  </div>
                </label>

                <label className="admin-field">
                  <span>Confirmar senha</span>

                  <div className="admin-password">
                    <input
                      type={mostrarConfirmacao ? "text" : "password"}
                      name="confirmarSenha"
                      value={form.confirmarSenha}
                      onChange={handleChange}
                      placeholder="Repita sua senha"
                      required
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setMostrarConfirmacao(!mostrarConfirmacao)
                      }
                      aria-label="Alternar visibilidade da confirmação"
                    >
                      {mostrarConfirmacao ? "Ocultar" : "Mostrar"}
                    </button>
                  </div>
                </label>

              </div>

              {mensagem && (
                <div className="admin-feedback admin-success">
                  {mensagem}
                </div>
              )}

              {erro && (
                <div className="admin-feedback admin-error">
                  {erro}
                </div>
              )}

              <button
                type="submit"
                className="admin-submit"
                disabled={carregando}
              >
                {carregando
                  ? "Cadastrando..."
                  : "Cadastrar administrador"}
                {!carregando && <span>→</span>}
              </button>

            </form>

            <p className="admin-back">
              Já possui acesso?
              <Link to="/"> Voltar para o login</Link>
            </p>

          </div>

        </section>

      </section>

    </main>
  );
}

export default CadastroAdministrador;
