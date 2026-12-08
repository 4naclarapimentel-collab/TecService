
import React, { useState } from "react";
import { Link } from "react-router-dom";

import "../home/home.css";
import "./CadastroCliente.css";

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

const formularioInicial = {
  nome: "",
  cpf: "",
  telefone: "",
  email: "",
  endereco: "",
  senha: "",
  confirmarSenha: "",
};

function CadastroCliente() {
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
    if (form.senha !== form.confirmarSenha) {
  setErro("As senhas não coincidem. Verifique e tente novamente.");
  setMensagem("");
  return;
}

    setCarregando(true);
    setMensagem("");
    setErro("");

    try {
      const response = await fetch("http://localhost:3000/Cliente", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
       body: JSON.stringify((({ confirmarSenha, ...dados }) => dados)(form)),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Erro ao cadastrar cliente.");
      }

      setMensagem("Cliente cadastrado com sucesso!");
      setForm(formularioInicial);

    } catch (error) {
      setErro(
        error.message || "Não foi possível conectar ao servidor."
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="dashboard cliente-dashboard">

      {/* MENU LATERAL */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-symbol">T</div>

          <div>
            <h2>TecService</h2>
            <span>GESTÃO INTELIGENTE</span>
          </div>
        </div>

        <div className="menu-label">MENU PRINCIPAL</div>

        <nav className="sidebar-menu">
          {menu.map((item) => (
            <Link
              key={item.rota}
              to={item.rota}
              className={`menu-item ${
                item.rota === "/CadastroCliente" ? "active" : ""
              }`}
            >
              <span className="menu-icon">{item.icone}</span>
              {item.titulo}
            </Link>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-profile">
            <div className="profile-avatar">T</div>

            <div>
              <strong>TecService</strong>
              <span>Área administrativa</span>
            </div>
          </div>
        </div>

      </aside>

      {/* CONTEÚDO PRINCIPAL */}
      <main className="dashboard-main cliente-main">

        {/* CABEÇALHO */}
        <header className="topbar">
          <div>
            <span className="breadcrumb">
              Painel / Cadastros / Clientes
            </span>

            <h1>Cadastro de clientes</h1>
          </div>

          <div className="topbar-right">
            <span className="status-dot"></span>
            <span>Sistema online</span>
            <div className="topbar-avatar">T</div>
          </div>
        </header>

        {/* BANNER */}
        <section className="cliente-banner">
          <div>
            <span className="cliente-banner-tag">
              PAINEL ADMINISTRATIVO
            </span>

            <h2>Novo cliente</h2>

            <p>
              Preencha as informações abaixo para cadastrar
              um novo cliente no TecService.
            </p>
          </div>

          <div className="cliente-banner-symbol">T</div>
        </section>

        {/* FORMULÁRIO */}
        <form onSubmit={handleSubmit} className="cliente-form">

          <section className="cliente-form-card">

            <div className="cliente-section-heading">
              <div className="cliente-section-icon">♙</div>

              <div>
                <h2>Informações do cliente</h2>
                <p>Dados pessoais e informações de contato</p>
              </div>
            </div>

            <div className="cliente-fields-grid">


              <label>
                Nome completo <span>*</span>
                <input
                  type="text"
                  name="nome"
                  value={form.nome}
                  onChange={handleChange}
                  placeholder="Digite o nome completo"
                  required
                />
              </label>

              <label>
                CPF <span>*</span>
                <input
                  type="text"
                  name="cpf"
                  value={form.cpf}
                  onChange={handleChange}
                  placeholder="Digite o CPF"
                  required
                />
              </label>

              <label>
                Telefone <span>*</span>
                <input
                  type="tel"
                  name="telefone"
                  value={form.telefone}
                  onChange={handleChange}
                  placeholder="(00) 00000-0000"
                  required
                />
              </label>

              <label>
                E-mail <span>*</span>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Digite o e-mail"
                  required
                />
              </label>

              <label>
                Endereço <span>*</span>
                <input
                  type="text"
                  name="endereco"
                  value={form.endereco}
                  onChange={handleChange}
                  placeholder="Rua, número, bairro e cidade"
                  required
                />
              </label>

            </div>
          </section>

          <section className="cliente-form-card">

            <div className="cliente-section-heading">
              <div className="cliente-section-icon">♧</div>

              <div>
                <h2>Dados de acesso</h2>
                <p>Defina a senha de acesso do cliente</p>
              </div>
            </div>

            <div className="cliente-fields-grid">

              <label>
                Senha <span>*</span>
                <input
                  type="password"
                  name="senha"
                  value={form.senha}
                  onChange={handleChange}
                  placeholder="Digite a senha"
                  required
                />
              </label>

              
                <label>
    Confirmar senha <span>*</span>
    <input
      type="password"
      name="confirmarSenha"
      value={form.confirmarSenha}
      onChange={handleChange}
      placeholder="Digite novamente a senha"
      required
    />
  </label>

            </div>
          </section>

          {/* BOTÕES */}
          <div className="cliente-actions">

            <button
              type="button"
              className="cliente-btn-clear"
              onClick={limparFormulario}
              disabled={carregando}
            >
              ↻ Limpar campos
            </button>

            <button
              type="submit"
              className="cliente-btn-save"
              disabled={carregando}
            >
              {carregando ? "Cadastrando..." : "▣ Salvar cadastro"}
            </button>

          </div>

        </form>

        {/* MENSAGENS */}
        {mensagem && (
          <p className="cliente-message sucesso" role="status">
            ✓ {mensagem}
          </p>
        )}

        {erro && (
          <p className="cliente-message erro" role="alert">
            {erro}
          </p>
        )}

        <footer className="dashboard-footer">
          TecService © 2026 — Sistema de Gestão Empresarial
        </footer>

      </main>
    </div>
  );
}

export default CadastroCliente;
