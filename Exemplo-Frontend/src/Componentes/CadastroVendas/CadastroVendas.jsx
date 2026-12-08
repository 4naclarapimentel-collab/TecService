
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
  { titulo: "Administradores", rota: "/CadastroAdministrador", icone: "♧" },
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

    setCarregando(true);
    setMensagem("");
    setErro("");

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
        throw new Error(data.error || "Erro ao cadastrar venda.");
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

        <main className="venda-page">
          <section className="venda-card">
            <header className="venda-header">
              <span className="venda-etiqueta">
                TECSERVICE • COMERCIAL
              </span>
              <h1>Registrar venda</h1>
              <p>
                Preencha as informações abaixo para registrar uma nova venda
                no sistema.
              </p>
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
                  <small>Informe o identificador do cliente cadastrado.</small>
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

              <div className="venda-acoes">
                <button type="submit" disabled={carregando}>
                  {carregando ? "Registrando..." : "Registrar venda"}
                  {!carregando && <span aria-hidden="true"> →</span>}
                </button>
              </div>
            </form>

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
          </section>
        </main>
      </main>
    </div>
  );
}

export default CadastroVendas;
