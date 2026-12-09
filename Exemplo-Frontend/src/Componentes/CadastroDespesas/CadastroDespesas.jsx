import { API_URL, authHeaders, getUsuario } from "../../api";
import { MENU_PRINCIPAL } from "../../menu";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import "../home/home.css";
import "../CadastroProduto/CadastroProduto.css";

export default function CadastroDespesas() {
  const usuario = getUsuario();
  const [despesas, setDespesas] = useState([]);
  const [totalPeriodo, setTotalPeriodo] = useState(0);
  const [form, setForm] = useState({
    descricao: "",
    categoria: "Operacional",
    valor: "",
    data: () => new Date().toISOString().slice(0, 10),
  });

  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function carregarDespesas() {
    try {
      const response = await fetch(`${API_URL}/despesas`, {
        headers: authHeaders(),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Erro ao carregar despesas.");
      }
      setDespesas(Array.isArray(data.despesas) ? data.despesas : []);
      setTotalPeriodo(Number(data.total_periodo || 0));
    } catch (error) {
      setErro(error.message || "Não foi possível carregar as despesas.");
    }
  }

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      data: new Date().toISOString().slice(0, 10),
    }));
    carregarDespesas();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setMensagem("");
    setErro("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setCarregando(true);
    setMensagem("");
    setErro("");

    try {
      const response = await fetch(`${API_URL}/despesas`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          descricao: form.descricao,
          categoria: form.categoria,
          valor: Number(form.valor),
          data: form.data,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Erro ao registrar despesa.");
      }

      setMensagem("Despesa registrada com sucesso!");
      setForm({
        descricao: "",
        categoria: "Operacional",
        valor: "",
        data: new Date().toISOString().slice(0, 10),
      });
      await carregarDespesas();
    } catch (error) {
      setErro(error.message || "Não foi possível registrar a despesa.");
    } finally {
      setCarregando(false);
    }
  }

  async function handleExcluir(id_despesa) {
    if (!window.confirm("Deseja excluir esta despesa?")) return;
    try {
      const response = await fetch(`${API_URL}/despesas/${id_despesa}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Erro ao excluir.");
      setMensagem("Despesa excluída com sucesso!");
      await carregarDespesas();
    } catch (error) {
      setErro(error.message);
    }
  }

  return (
    <div className="dashboard produto-dashboard">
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
              className={`menu-item ${item.rota === "/CadastroDespesas" ? "active" : ""}`}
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

      <main className="dashboard-main produto-main">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Painel</span>
            <span className="breadcrumb-separator">/</span>
            <strong>Despesas</strong>
          </div>
          <div className="topbar-right">
            <span className="status-dot"></span>
            <span>Sistema online</span>
            <div className="topbar-avatar">{usuario?.nome?.[0] || "A"}</div>
          </div>
        </header>

        <div className="produto-page">
          <section className="produto-banner">
            <span>CONTAS A PAGAR</span>
            <h1>Controle de Despesas</h1>
            <p>Lance custos operacionais, fornecedores e contas da empresa (acesso exclusivo Proprietário).</p>
          </section>

          <section className="produto-card">
            <div className="produto-card-heading">
              <div className="produto-heading-icon">↘</div>
              <div>
                <h2>Nova despesa</h2>
                <p>Informe os dados do gasto realizado.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="produto-form">
              <div className="produto-campos">
                <label className="produto-campo">
                  <span>Descrição</span>
                  <input
                    type="text"
                    name="descricao"
                    value={form.descricao}
                    onChange={handleChange}
                    placeholder="Ex.: Conta de energia elétrica"
                    required
                  />
                </label>

                <label className="produto-campo">
                  <span>Categoria</span>
                  <select
                    name="categoria"
                    value={form.categoria}
                    onChange={handleChange}
                    style={{ minHeight: "47px", padding: "10px 14px", borderRadius: "10px", border: "1px solid #e2dee8" }}
                  >
                    <option value="Operacional">Operacional</option>
                    <option value="Fornecedores">Fornecedores / Peças</option>
                    <option value="Aluguel e Contas">Aluguel e Contas</option>
                    <option value="Salários">Salários / Equipe</option>
                    <option value="Outros">Outros</option>
                  </select>
                </label>

                <label className="produto-campo">
                  <span>Valor (R$)</span>
                  <div className="produto-input-prefixo">
                    <span>R$</span>
                    <input
                      type="number"
                      name="valor"
                      value={form.valor}
                      onChange={handleChange}
                      min="0.01"
                      step="0.01"
                      required
                    />
                  </div>
                </label>

                <label className="produto-campo">
                  <span>Data</span>
                  <input
                    type="date"
                    name="data"
                    value={typeof form.data === "string" ? form.data : ""}
                    onChange={handleChange}
                    required
                  />
                </label>
              </div>

              <div className="produto-acoes">
                <button type="submit" disabled={carregando}>
                  {carregando ? "Registrando..." : "Lançar despesa →"}
                </button>
              </div>
            </form>

            {mensagem && <p className="produto-feedback sucesso">{mensagem}</p>}
            {erro && <p className="produto-feedback erro">{erro}</p>}
          </section>

          <section className="produto-card produto-lista-card">
            <div className="produto-lista-topo">
              <div className="produto-card-heading" style={{ borderBottom: 0, marginBottom: 0, paddingBottom: 0 }}>
                <div className="produto-heading-icon">▣</div>
                <div>
                  <h2>Despesas lançadas ({despesas.length})</h2>
                  <p>
                    Total acumulado:{" "}
                    <strong>
                      {totalPeriodo.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                    </strong>
                  </p>
                </div>
              </div>
            </div>

            {despesas.length === 0 ? (
              <p className="produto-vazio">Nenhuma despesa lançada ainda.</p>
            ) : (
              <div className="produto-tabela-wrapper">
                <table className="produto-tabela">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Data</th>
                      <th>Descrição</th>
                      <th>Categoria</th>
                      <th>Valor</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {despesas.map((d) => (
                      <tr key={d.id_despesa}>
                        <td><strong>#{d.id_despesa}</strong></td>
                        <td>{new Date(d.data).toLocaleDateString("pt-BR", { timeZone: "UTC" })}</td>
                        <td><strong>{d.descricao}</strong></td>
                        <td>{d.categoria}</td>
                        <td>
                          <strong style={{ color: "#b42318" }}>
                            {Number(d.valor).toLocaleString("pt-BR", {
                              style: "currency",
                              currency: "BRL",
                            })}
                          </strong>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn-excluir-tabela"
                            onClick={() => handleExcluir(d.id_despesa)}
                          >
                            Excluir
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <footer className="produto-footer">TecService © 2026 - Sistema de Gestão</footer>
        </div>
      </main>
    </div>
  );
}
