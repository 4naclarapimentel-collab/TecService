
import React, { useState } from "react";
import { Link } from "react-router-dom";
import "../home/home.css";
import "./CadastroAdministrador.css";

const menu = [
  { titulo: "Visão geral", rota: "/Home", icone: "⌂" },
  { titulo: "Clientes", rota: "/CadastroCliente", icone: "♙" },
  { titulo: "Produtos", rota: "/CadastroProduto", icone: "▣" },
  { titulo: "Vendas", rota: "/CadastroVendas", icone: "↗" },
  { titulo: "Itens de venda", rota: "/CadastroItem_Venda", icone: "▤" },
  { titulo: "Serviços", rota: "/CadastroServico", icone: "⚙" },
  { titulo: "Boletos", rota: "/CadastroBoletos", icone: "▧" },
  { titulo: "Administradores", rota: "/CadastroAdministrador", icone: "♧" },
];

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

    setCarregando(true);

    try {
      const { confirmarSenha, ...dadosAdministrador } = form;

      const response = await fetch("http://localhost:3000/Administrador", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(dadosAdministrador),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Erro ao cadastrar administrador.");
      }

      setMensagem("Administrador cadastrado com sucesso!");
      setForm(formularioInicial);
    } catch (error) {
      setErro(error.message || "Não foi possível cadastrar o administrador.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="dashboard administrador-dashboard">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-symbol">T</div>
          <span>TecService</span>
        </div>

        <span className="menu-label">MENU PRINCIPAL</span>

        <nav className="sidebar-menu">
          {menu.map((item) => (
            <Link
              key={item.rota}
              to={item.rota}
              className={`menu-item ${
                item.rota === "/CadastroAdministrador" ? "active" : ""
              }`}
            >
              <span className="menu-icon">{item.icone}</span>
              <span>{item.titulo}</span>
            </Link>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-profile">
            <div className="profile-avatar">A</div>
            <div>
              <strong>Administrador</strong>
              <span>Gestor do sistema</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="dashboard-main administrador-main">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Painel</span>
            <span className="breadcrumb-separator">/</span>
            <strong>Administradores</strong>
          </div>

          <div className="topbar-right">
            <span className="status-dot"></span>
            <span>Sistema online</span>
            <div className="topbar-avatar">A</div>
          </div>
        </header>

        <div className="administrador-content">
          <section className="administrador-banner">
            <div className="administrador-banner-content">
              <span className="administrador-eyebrow">
                GESTÃO DE USUÁRIOS
              </span>
              <h1>Novo administrador</h1>
              <p>
                Cadastre e organize os usuários responsáveis pelo sistema.
              </p>
            </div>

            <span className="administrador-banner-decoration">A</span>
          </section>

          <section className="administrador-form-card">
            <div className="administrador-section-heading">
              <div className="administrador-section-icon">♧</div>

              <div>
                <h2>Informações do administrador</h2>
                <p>Preencha os dados abaixo para realizar o cadastro.</p>
              </div>
            </div>

            <form
              className="administrador-form"
              onSubmit={handleSubmit}
            >
              <div className="administrador-fields-grid">
                <label className="administrador-field">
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

                <label className="administrador-field">
                  <span>Perfil</span>
                  <select
                    name="perfil"
                    value={form.perfil}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Selecione o perfil</option>
                    <option value="PROPRIETARIO">Proprietário</option>
                    <option value="FUNCIONARIO">Funcionário</option>
                    <option value="CLIENTE">Cliente</option>
                  </select>
                </label>

                <label className="administrador-field">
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

                <label className="administrador-field">
                  <span>Telefone</span>
                  <input
                    type="tel"
                    name="telefone"
                    value={form.telefone}
                    onChange={handleChange}
                    placeholder="Digite o telefone"
                    maxLength="20"
                    required
                  />
                </label>

                <label className="administrador-field administrador-field-full">
                  <span>E-mail</span>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Digite o endereço de e-mail"
                    maxLength="100"
                    required
                  />
                </label>

                <label className="administrador-field">
                  <span>Senha</span>
                  <input
                    type="password"
                    name="senha"
                    value={form.senha}
                    onChange={handleChange}
                    placeholder="Digite a senha"
                    maxLength="255"
                    required
                  />
                </label>

                <label className="administrador-field">
                  <span>Confirmar senha</span>
                  <input
                    type="password"
                    name="confirmarSenha"
                    value={form.confirmarSenha}
                    onChange={handleChange}
                    placeholder="Digite a senha novamente"
                    required
                  />
                </label>
              </div>

              {mensagem && (
                <div className="administrador-message administrador-success">
                  {mensagem}
                </div>
              )}

              {erro && (
                <div className="administrador-message administrador-error">
                  {erro}
                </div>
              )}

              <div className="administrador-actions">
                <button
                  type="button"
                  className="administrador-btn-clear"
                  onClick={limparFormulario}
                  disabled={carregando}
                >
                  Limpar campos
                </button>

                <button
                  type="submit"
                  className="administrador-btn-save"
                  disabled={carregando}
                >
                  {carregando ? "Cadastrando..." : "Cadastrar administrador"}
                </button>
              </div>
            </form>
          </section>

          <footer className="administrador-footer">
            TecService · Sistema de gestão
          </footer>
        </div>
      </main>
    </div>
  );
}

export default CadastroAdministrador;
