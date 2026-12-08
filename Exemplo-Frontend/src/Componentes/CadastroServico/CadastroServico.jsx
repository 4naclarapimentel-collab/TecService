
import React, { useState } from "react";
import { Link } from "react-router-dom";
import "../home/home.css";
import "./CadastroServico.css";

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

function CadastroServico() {
  const formularioInicial = {
    descricao: "",
    tipo_servico: "",
    data_agendamento: "",
    status: "AGENDADO",
    valor: "",
    id_cliente: "",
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

    setCarregando(true);
    setMensagem("");
    setErro("");

    try {
      const response = await fetch("http://localhost:3000/Servico", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          valor: Number(form.valor),
          id_cliente: Number(form.id_cliente),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Erro ao cadastrar serviço.");
      }

      setMensagem("Serviço cadastrado com sucesso!");
      setForm(formularioInicial);
    } catch (error) {
      setErro(error.message || "Não foi possível cadastrar o serviço.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="dashboard servico-dashboard">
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
                item.rota === "/CadastroServico" ? "active" : ""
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

      <main className="dashboard-main servico-main">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Painel</span>
            <span className="breadcrumb-separator">/</span>
            <strong>Serviços</strong>
          </div>

          <div className="topbar-right">
            <span className="status-dot"></span>
            <span>Sistema online</span>
            <div className="topbar-avatar">A</div>
          </div>
        </header>

        <div className="servico-content">
          <section className="servico-banner">
            <div className="servico-banner-content">
              <span className="servico-eyebrow">GESTÃO DE SERVIÇOS</span>
              <h1>Novo serviço</h1>
              <p>
                Registre e organize os serviços agendados para seus clientes.
              </p>
            </div>

            <span className="servico-banner-decoration">S</span>
          </section>

          <section className="servico-form-card">
            <div className="servico-section-heading">
              <div className="servico-section-icon">⚙</div>

              <div>
                <h2>Informações do serviço</h2>
                <p>Preencha os dados abaixo para cadastrar um serviço.</p>
              </div>
            </div>

            <form className="servico-form" onSubmit={handleSubmit}>
              <div className="servico-fields-grid">
                <label className="servico-field">
                  <span>Tipo de serviço</span>
                  <input
                    type="text"
                    name="tipo_servico"
                    value={form.tipo_servico}
                    onChange={handleChange}
                    placeholder="Ex.: Manutenção, instalação..."
                    maxLength="100"
                    required
                  />
                </label>

                <label className="servico-field">
                  <span>Data e horário do agendamento</span>
                  <input
                    type="datetime-local"
                    name="data_agendamento"
                    value={form.data_agendamento}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label className="servico-field servico-field-full">
                  <span>Descrição</span>
                  <textarea
                    name="descricao"
                    value={form.descricao}
                    onChange={handleChange}
                    placeholder="Descreva os detalhes do serviço..."
                    maxLength="255"
                    rows="4"
                    required
                  />
                </label>

                <label className="servico-field">
                  <span>Valor do serviço (R$)</span>
                  <input
                    type="number"
                    name="valor"
                    value={form.valor}
                    onChange={handleChange}
                    placeholder="Ex.: 150,00"
                    min="0"
                    step="0.01"
                    required
                  />
                </label>

                <label className="servico-field">
                  <span>Status do serviço</span>
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    required
                  >
                    <option value="AGENDADO">Agendado</option>
                    <option value="EM_ANDAMENTO">Em andamento</option>
                    <option value="CONCLUIDO">Concluído</option>
                    <option value="CANCELADO">Cancelado</option>
                  </select>
                </label>

                <label className="servico-field servico-field-full">
                  <span>ID do cliente</span>
                  <input
                    type="number"
                    name="id_cliente"
                    value={form.id_cliente}
                    onChange={handleChange}
                    placeholder="Informe o código de identificação do cliente"
                    min="1"
                    step="1"
                    required
                  />
                  <small>
                    Informe o ID de um cliente já cadastrado no sistema.
                  </small>
                </label>
              </div>

              {mensagem && (
                <div className="servico-message servico-success">
                  {mensagem}
                </div>
              )}

              {erro && (
                <div className="servico-message servico-error">
                  {erro}
                </div>
              )}

              <div className="servico-actions">
                <button
                  type="button"
                  className="servico-btn-clear"
                  onClick={limparFormulario}
                  disabled={carregando}
                >
                  Limpar campos
                </button>

                <button
                  type="submit"
                  className="servico-btn-save"
                  disabled={carregando}
                >
                  {carregando ? "Cadastrando..." : "Cadastrar serviço"}
                </button>
              </div>
            </form>
          </section>

          <footer className="servico-footer">
            TecService · Sistema de gestão
          </footer>
        </div>
      </main>
    </div>
  );
}

export default CadastroServico;
