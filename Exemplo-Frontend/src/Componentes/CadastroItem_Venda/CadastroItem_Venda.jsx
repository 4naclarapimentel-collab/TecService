
import React, { useState } from "react";
import { Link } from "react-router-dom";

import "../home/home.css";
import "./CadastroItem_Venda.css";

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

function CadastroItem_Venda() {
  const formularioInicial = {
    quantidade: "",
    valor_unitario: "",
    id_venda: "",
    id_produto: "",
  };

  const [form, setForm] = useState(formularioInicial);
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState(false);
  const [carregando, setCarregando] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setMensagem("");
    setErro(false);
  }

  function limparFormulario() {
    setForm(formularioInicial);
    setMensagem("");
    setErro(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setMensagem("");
    setErro(false);

    if (
      !Number.isInteger(Number(form.quantidade)) ||
      Number(form.quantidade) <= 0
    ) {
      setErro(true);
      setMensagem("Informe uma quantidade válida.");
      return;
    }

    if (
      !Number.isFinite(Number(form.valor_unitario)) ||
      Number(form.valor_unitario) < 0
    ) {
      setErro(true);
      setMensagem("Informe um valor unitário válido.");
      return;
    }

    if (!form.id_venda || !form.id_produto) {
      setErro(true);
      setMensagem("Preencha o ID da venda e o ID do produto.");
      return;
    }

    setCarregando(true);

    try {
      const response = await fetch(
        "http://localhost:3000/Item_Venda",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            quantidade: Number(form.quantidade),
            valor_unitario: Number(form.valor_unitario),
            id_venda: Number(form.id_venda),
            id_produto: Number(form.id_produto),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || data.erro || "Erro ao cadastrar item de venda."
        );
      }

      setMensagem("Item de venda cadastrado com sucesso!");
      setForm(formularioInicial);
    } catch (error) {
      setErro(true);
      setMensagem(
        error.message || "Não foi possível cadastrar o item."
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="dashboard item-venda-dashboard">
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
                item.rota === "/CadastroItem_Venda" ? "active" : ""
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

      <main className="dashboard-main item-venda-main">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Painel</span>
            <span className="breadcrumb-separator">/</span>
            <strong>Itens de venda</strong>
          </div>

          <div className="topbar-right">
            <span className="status-dot"></span>
            <span>Sistema online</span>
            <div className="topbar-avatar">A</div>
          </div>
        </header>

        <div className="item-venda-content">
          <section className="item-venda-banner">
            <div>
              <span className="item-venda-banner-tag">
                CONTROLE COMERCIAL
              </span>

              <h1>Cadastro de Itens de Venda</h1>

              <p>
                Adicione produtos às vendas e registre suas respectivas
                quantidades e valores.
              </p>
            </div>

            <div className="item-venda-banner-icon">♧</div>
          </section>

          <section className="item-venda-card">
            <div className="item-venda-card-heading">
              <div className="item-venda-heading-icon">+</div>

              <div>
                <h2>Dados do item</h2>
                <p>Preencha as informações para cadastrar um item.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="item-venda-fields">
                <div className="item-venda-field">
                  <label htmlFor="quantidade">
                    Quantidade
                  </label>

                  <input
                    id="quantidade"
                    type="number"
                    name="quantidade"
                    value={form.quantidade}
                    onChange={handleChange}
                    placeholder="Digite a quantidade"
                    min="1"
                    step="1"
                    required
                  />
                </div>

                <div className="item-venda-field">
                  <label htmlFor="valor_unitario">
                    Valor unitário (R$)
                  </label>

                  <input
                    id="valor_unitario"
                    type="number"
                    name="valor_unitario"
                    value={form.valor_unitario}
                    onChange={handleChange}
                    placeholder="Ex.: 49.90"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>

                <div className="item-venda-field">
                  <label htmlFor="id_venda">
                    ID da venda
                  </label>

                  <input
                    id="id_venda"
                    type="number"
                    name="id_venda"
                    value={form.id_venda}
                    onChange={handleChange}
                    placeholder="Digite o ID da venda"
                    min="1"
                    step="1"
                    required
                  />
                </div>

                <div className="item-venda-field">
                  <label htmlFor="id_produto">
                    ID do produto
                  </label>

                  <input
                    id="id_produto"
                    type="number"
                    name="id_produto"
                    value={form.id_produto}
                    onChange={handleChange}
                    placeholder="Digite o ID do produto"
                    min="1"
                    step="1"
                    required
                  />
                </div>
              </div>

              {mensagem && (
                <p
                  className={`item-venda-message ${
                    erro
                      ? "item-venda-error"
                      : "item-venda-success"
                  }`}
                  role="alert"
                >
                  {mensagem}
                </p>
              )}

              <div className="item-venda-actions">
                <button
                  type="button"
                  className="item-venda-clear"
                  onClick={limparFormulario}
                  disabled={carregando}
                >
                  Limpar
                </button>

                <button
                  type="submit"
                  className="item-venda-submit"
                  disabled={carregando}
                >
                  {carregando ? "Cadastrando..." : "Cadastrar item"}
                </button>
              </div>
            </form>
          </section>

          <footer className="item-venda-footer">
            TecService © 2026 - Sistema de Gestão
          </footer>
        </div>
      </main>
    </div>
  );
}

export default CadastroItem_Venda;
