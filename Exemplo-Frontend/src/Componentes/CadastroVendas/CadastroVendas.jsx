
import React, { useState } from "react";
import { Link } from "react-router-dom";

import "../home/home.css";
import "./CadastroVendas.css";

const menu = [
  { titulo: "Visão geral", rota: "/Home", icone: "⌂" },
  { titulo: "Clientes", rota: "/CadastroCliente", icone: "♙" },
  { titulo: "Produtos", rota: "/CadastroProduto", icone: "▣" },
  { titulo: "Vendas", rota: "/CadastroVendas", icone: "↗" },
  { titulo: "Itens de venda", rota: "/CadastroItem_Venda", icone: "▤" },
  { titulo: "Serviços", rota: "/CadastroServico", icone: "⚙" },
  { titulo: "Boletos", rota: "/CadastroBoletos", icone: "▧" },
 { titulo: "Usuários", rota: "/CadastroAdministrador", icone: "♧" },
];

function CadastroVendas() {
  const [form, setForm] = useState({
    data_venda: "",
    valor_total: "",
    id_cliente: "",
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

    setMensagem("");
    setErro("");

    if (!form.data_venda || !form.id_cliente || !form.valor_total) {
      setErro("Preencha todos os campos.");
      return;
    }

    if (
      !Number.isInteger(Number(form.id_cliente)) ||
      Number(form.id_cliente) <= 0
    ) {
      setErro("Informe um ID de cliente válido.");
      return;
    }

    if (
      !Number.isFinite(Number(form.valor_total)) ||
      Number(form.valor_total) < 0
    ) {
      setErro("Informe um valor total válido.");
      return;
    }

    setCarregando(true);

    try {
      const response = await fetch("http://localhost:3000/Vendas", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          valor_total: Number(form.valor_total),
          id_cliente: Number(form.id_cliente),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || data.erro || "Erro ao cadastrar venda."
        );
      }

      setMensagem("Venda cadastrada com sucesso!");

      setForm({
        data_venda: "",
        valor_total: "",
        id_cliente: "",
      });
    } catch (error) {
      setErro(error.message || "Não foi possível cadastrar a venda.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="dashboard vendas-dashboard">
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
                item.rota === "/CadastroVendas" ? "active" : ""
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

      <main className="dashboard-main vendas-main">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Painel</span>
            <span className="breadcrumb-separator">/</span>
            <strong>Vendas</strong>
          </div>

          <div className="topbar-right">
            <span className="status-dot"></span>
            <span>Sistema online</span>
            <div className="topbar-avatar">A</div>
          </div>
        </header>

        <div className="venda-page">

          {/* BANNER ROXO */}
          <section className="venda-banner">
            <div>
              <span className="venda-banner-tag">
                CONTROLE COMERCIAL
              </span>

              <h1>Cadastro de Vendas</h1>

              <p>
                Registre novas vendas, acompanhe os valores e gerencie
                as informações comerciais do sistema.
              </p>
            </div>
          </section>

          {/* FORMULÁRIO */}
          <section className="venda-card">

            <header className="venda-header">
              <div className="venda-heading-icon">+</div>

              <div>
                <h2>Dados da venda</h2>
                <p>
                  Preencha as informações abaixo para registrar uma
                  nova venda no sistema.
                </p>
              </div>
            </header>

            <form onSubmit={handleSubmit} className="venda-form">
              <div className="venda-campos">

                <label className="venda-campo">
                  <span>Data da venda</span>

                  <input
                    type="date"
                    name="data_venda"
                    value={form.data_venda}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label className="venda-campo">
                  <span>ID do cliente</span>

                  <input
                    type="number"
                    name="id_cliente"
                    value={form.id_cliente}
                    onChange={handleChange}
                    placeholder="Digite o ID do cliente"
                    min="1"
                    step="1"
                    required
                  />

                  <small>
                    Informe o identificador do cliente cadastrado.
                  </small>
                </label>

                <label className="venda-campo venda-valor">
                  <span>Valor total da venda</span>

                  <div className="venda-input-prefixo">
                    <span>R$</span>

                    <input
                      type="number"
                      name="valor_total"
                      value={form.valor_total}
                      onChange={handleChange}
                      placeholder="0,00"
                      min="0"
                      step="0.01"
                      required
                    />
                  </div>
                </label>

              </div>

              {/* RESUMO DO VALOR */}
              <div className="venda-resumo">
                <div className="venda-resumo-icone">
                  <span>R$</span>
                </div>

                <div>
                  <span>Valor informado</span>

                  <strong>
                    {Number(form.valor_total || 0).toLocaleString("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    })}
                  </strong>
                </div>
              </div>

              {/* MENSAGENS */}
              {mensagem && (
                <p className="venda-feedback sucesso" role="status">
                  {mensagem}
                </p>
              )}

              {erro && (
                <p className="venda-feedback erro" role="alert">
                  {erro}
                </p>
              )}

              {/* BOTÃO */}
              <div className="venda-acoes">
                <button type="submit" disabled={carregando}>
                  {carregando ? "Registrando..." : "Registrar venda"}
                  {!carregando && <span aria-hidden="true"> →</span>}
                </button>
              </div>

            </form>
          </section>

          <footer className="venda-footer">
            TecService © 2026 - Sistema de Gestão
          </footer>

        </div>
      </main>
    </div>
  );
}

export default CadastroVendas;
