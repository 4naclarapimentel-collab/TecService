import { API_URL, authHeaders, getUsuario } from "../../api";
import { MENU_PRINCIPAL } from "../../menu";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../home/home.css";
import "./CadastroServico.css";

function CadastroServico() {
  const usuario = getUsuario();
  const formularioInicial = {
    descricao: "",
    tipo_servico: "",
    data_agendamento: "",
    status: "AGENDADO",
    valor: "",
    id_cliente: "",
  };

  const [form, setForm] = useState(formularioInicial);
  const [clientes, setClientes] = useState([]);
  const [servicos, setServicos] = useState([]);
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function carregarDados() {
    try {
      const [resCli, resSer] = await Promise.all([
        fetch(`${API_URL}/clientes`, { headers: authHeaders() }),
        fetch(`${API_URL}/servicos`, { headers: authHeaders() }),
      ]);
      const [dadosCli, dadosSer] = await Promise.all([resCli.json(), resSer.json()]);
      if (resCli.ok && Array.isArray(dadosCli)) setClientes(dadosCli);
      if (resSer.ok && Array.isArray(dadosSer)) setServicos(dadosSer);
    } catch (error) {
      setErro(error.message || "Erro ao carregar dados.");
    }
  }

  useEffect(() => {
    carregarDados();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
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
      const response = await fetch(`${API_URL}/servicos`, {
        method: "POST",
        headers: authHeaders(),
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

      setMensagem(`Serviço #${data.id_servico} cadastrado com sucesso!`);
      setForm(formularioInicial);
      await carregarDados();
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
          <div>
            <h2>TecService</h2>
            <span>GESTÃO INTELIGENTE</span>
          </div>
        </div>

        <span className="menu-label">MENU PRINCIPAL</span>

        <nav className="sidebar-menu">
          {MENU_PRINCIPAL.map((item) => (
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
            <div className="profile-avatar">{usuario?.nome?.[0] || "A"}</div>
            <div>
              <strong>{usuario?.nome || "Administrador"}</strong>
              <span>{usuario?.perfil || "Gestor do sistema"}</span>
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
            <div className="topbar-avatar">{usuario?.nome?.[0] || "A"}</div>
          </div>
        </header>

        <div className="servico-content">
          <section className="servico-banner">
            <div className="servico-banner-content">
              <span className="servico-eyebrow">GESTÃO DE SERVIÇOS</span>
              <h1>Ordens de Serviço</h1>
              <p>Registre e acompanhe os serviços agendados para seus clientes.</p>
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
                  <span>Cliente</span>
                  <select
                    name="id_cliente"
                    value={form.id_cliente}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Selecione um cliente cadastrado</option>
                    {clientes.map((c) => (
                      <option key={c.id_cliente} value={c.id_cliente}>
                        ID #{c.id_cliente} — {c.nome} ({c.documento})
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {mensagem && <div className="servico-message servico-success">{mensagem}</div>}
              {erro && <div className="servico-message servico-error">{erro}</div>}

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

          <section className="servico-form-card" style={{ marginTop: "24px" }}>
            <div className="servico-section-heading">
              <div className="servico-section-icon">▤</div>
              <div>
                <h2>Serviços cadastrados ({servicos.length})</h2>
                <p>Lista de ordens de serviço registradas.</p>
              </div>
            </div>

            {servicos.length === 0 ? (
              <p style={{ textAlign: "center", color: "#898398", padding: "20px" }}>
                Nenhum serviço cadastrado ainda.
              </p>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table className="produto-tabela">
                  <thead>
                    <tr>
                      <th>OS</th>
                      <th>Tipo</th>
                      <th>Cliente</th>
                      <th>Agendamento</th>
                      <th>Valor</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {servicos.map((s) => (
                      <tr key={s.id_servico}>
                        <td><strong>#{s.id_servico}</strong></td>
                        <td><strong>{s.tipo_servico}</strong></td>
                        <td>ID #{s.id_cliente} — {s.cliente?.nome}</td>
                        <td>{new Date(s.data_agendamento).toLocaleString("pt-BR")}</td>
                        <td>
                          <strong>
                            {Number(s.valor).toLocaleString("pt-BR", {
                              style: "currency",
                              currency: "BRL",
                            })}
                          </strong>
                        </td>
                        <td>{s.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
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
