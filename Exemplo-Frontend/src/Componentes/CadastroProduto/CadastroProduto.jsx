
import React, { useState } from "react";
import { Link } from "react-router-dom";

import "../home/home.css";
import "./CadastroProduto.css";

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

function CadastroProduto() {
  const [form, setForm] = useState({
    nome: "",
    descricao: "",
    preco_venda: "",
    quantidade_historico: "",
  });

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

  async function handleSubmit(event) {
    event.preventDefault();

    setCarregando(true);
    setMensagem("");
    setErro("");

    try {
      const response = await fetch("http://localhost:3000/Produto", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          preco_venda: Number(form.preco_venda),
          quantidade_historico: Number(form.quantidade_historico),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Erro ao cadastrar produto.");
      }

      setMensagem("Produto cadastrado com sucesso!");

      setForm({
        nome: "",
        descricao: "",
        preco_venda: "",
        quantidade_historico: "",
      });
    } catch (error) {
      setErro(error.message || "Não foi possível cadastrar o produto.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="dashboard produto-dashboard">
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
                item.rota === "/CadastroProduto" ? "active" : ""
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

      <main className="dashboard-main produto-main">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Painel</span>
            <span className="breadcrumb-separator">/</span>
            <strong>Produtos</strong>
          </div>

          <div className="topbar-right">
            <span className="status-dot"></span>
            <span>Sistema online</span>
            <div className="topbar-avatar">A</div>
          </div>
        </header>

        <div className="produto-page">
          <section className="produto-banner">
            <span>CONTROLE DE ESTOQUE</span>
            <h1>Cadastro de Produtos</h1>
            <p>
              Adicione novos produtos ao sistema e gerencie as informações
              do estoque.
            </p>
          </section>

          <section className="produto-card">
            <div className="produto-card-heading">
              <div className="produto-heading-icon">+</div>
              <div>
                <h2>Dados do produto</h2>
                <p>Preencha as informações para cadastrar um novo produto.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="produto-form">
              <div className="produto-campos">
                <label className="produto-campo campo-nome">
                  <span>Nome do produto</span>
                  <input
                    type="text"
                    name="nome"
                    value={form.nome}
                    onChange={handleChange}
                    placeholder="Ex.: Câmera de segurança"
                    maxLength={100}
                    required
                  />
                </label>

                <label className="produto-campo campo-descricao">
                  <span>Descrição</span>
                  <textarea
                    name="descricao"
                    value={form.descricao}
                    onChange={handleChange}
                    placeholder="Descreva as características do produto"
                    maxLength={255}
                    rows={4}
                    required
                  />
                  <small>Máximo de 255 caracteres.</small>
                </label>

                <label className="produto-campo">
                  <span>Preço de venda</span>
                  <div className="produto-input-prefixo">
                    <span>R$</span>
                    <input
                      type="number"
                      name="preco_venda"
                      value={form.preco_venda}
                      onChange={handleChange}
                      placeholder="0,00"
                      min="0"
                      step="0.01"
                      required
                    />
                  </div>
                </label>

                <label className="produto-campo">
                  <span>Quantidade em estoque</span>
                  <input
                    type="number"
                    name="quantidade_historico"
                    value={form.quantidade_historico}
                    onChange={handleChange}
                    placeholder="Digite a quantidade"
                    min="0"
                    step="1"
                    required
                  />
                </label>
              </div>

              <div className="produto-acoes">
                <button type="submit" disabled={carregando}>
                  {carregando ? "Cadastrando..." : "Cadastrar produto"}
                  {!carregando && <span aria-hidden="true"> →</span>}
                </button>
              </div>
            </form>

            {mensagem && (
              <p className="produto-feedback sucesso" role="status">
                {mensagem}
              </p>
            )}

            {erro && (
              <p className="produto-feedback erro" role="alert">
                {erro}
              </p>
            )}
          </section>

          <footer className="produto-footer">
            TecService © 2026 - Sistema de Gestão
          </footer>
        </div>
      </main>
    </div>
  );
}

export default CadastroProduto;
