import { API_URL, authHeaders, getUsuario } from "../../api";
import { MENU_PRINCIPAL } from "../../menu";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import "../home/home.css";
import "../CadastroProduto/CadastroProduto.css";

export default function MovimentacaoEstoque() {
  const usuario = getUsuario();
  const [produtos, setProdutos] = useState([]);
  const [movimentacoes, setMovimentacoes] = useState([]);
  const [form, setForm] = useState({
    id_produto: "",
    tipo: "ENTRADA",
    quantidade: "",
    observacao: "",
  });

  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function carregarDados() {
    try {
      const [resProd, resMov] = await Promise.all([
        fetch(`${API_URL}/produtos`, { headers: authHeaders() }),
        fetch(`${API_URL}/movimentacoes-estoque`, { headers: authHeaders() }),
      ]);
      const [dadosProd, dadosMov] = await Promise.all([resProd.json(), resMov.json()]);
      if (resProd.ok && Array.isArray(dadosProd)) setProdutos(dadosProd);
      if (resMov.ok && Array.isArray(dadosMov)) setMovimentacoes(dadosMov);
    } catch (error) {
      setErro(error.message || "Erro ao carregar movimentações.");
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

  async function handleSubmit(event) {
    event.preventDefault();
    setCarregando(true);
    setMensagem("");
    setErro("");

    try {
      const response = await fetch(`${API_URL}/movimentacoes-estoque`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          id_produto: Number(form.id_produto),
          tipo: form.tipo,
          quantidade: Number(form.quantidade),
          observacao: form.observacao || undefined,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Erro ao registrar movimentação.");
      }

      setMensagem(`Movimentação registrada! Novo saldo em estoque: ${data.estoque_atualizado} un.`);
      setForm({ id_produto: "", tipo: "ENTRADA", quantidade: "", observacao: "" });
      await carregarDados();
    } catch (error) {
      setErro(error.message || "Não foi possível registrar a movimentação.");
    } finally {
      setCarregando(false);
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
              className={`menu-item ${item.rota === "/MovimentacaoEstoque" ? "active" : ""}`}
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
            <strong>Movimentação de Estoque</strong>
          </div>
          <div className="topbar-right">
            <span className="status-dot"></span>
            <span>Sistema online</span>
            <div className="topbar-avatar">{usuario?.nome?.[0] || "A"}</div>
          </div>
        </header>

        <div className="produto-page">
          <section className="produto-banner">
            <span>CONTROLE DE INVENTÁRIO</span>
            <h1>Entrada e Saída de Estoque</h1>
            <p>Registre reposições de compra ou baixas manuais de peças e acompanhe o histórico.</p>
          </section>

          <section className="produto-card">
            <div className="produto-card-heading">
              <div className="produto-heading-icon">⇅</div>
              <div>
                <h2>Nova movimentação</h2>
                <p>Atualize o saldo de um produto cadastrado.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="produto-form">
              <div className="produto-campos">
                <label className="produto-campo">
                  <span>Produto</span>
                  <select
                    name="id_produto"
                    value={form.id_produto}
                    onChange={handleChange}
                    required
                    style={{ minHeight: "47px", padding: "10px 14px", borderRadius: "10px", border: "1px solid #e2dee8" }}
                  >
                    <option value="">Selecione um produto</option>
                    {produtos.map((p) => (
                      <option key={p.id_produto} value={p.id_produto}>
                        #{p.id_produto} — {p.nome} (Saldo atual: {p.quantidade_estoque})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="produto-campo">
                  <span>Tipo de movimentação</span>
                  <select
                    name="tipo"
                    value={form.tipo}
                    onChange={handleChange}
                    required
                    style={{ minHeight: "47px", padding: "10px 14px", borderRadius: "10px", border: "1px solid #e2dee8" }}
                  >
                    <option value="ENTRADA">ENTRADA (Reposição / Compra)</option>
                    <option value="SAIDA">SAÍDA (Uso interno / Perda / Ajuste)</option>
                  </select>
                </label>

                <label className="produto-campo">
                  <span>Quantidade</span>
                  <input
                    type="number"
                    name="quantidade"
                    value={form.quantidade}
                    onChange={handleChange}
                    placeholder="Ex.: 10"
                    min="1"
                    step="1"
                    required
                  />
                </label>

                <label className="produto-campo">
                  <span>Observação (opcional)</span>
                  <input
                    type="text"
                    name="observacao"
                    value={form.observacao}
                    onChange={handleChange}
                    placeholder="Ex.: Nota fiscal 123, reposição de estoque"
                    maxLength={255}
                  />
                </label>
              </div>

              <div className="produto-acoes">
                <button type="submit" disabled={carregando}>
                  {carregando ? "Registrando..." : "Registrar movimentação →"}
                </button>
              </div>
            </form>

            {mensagem && <p className="produto-feedback sucesso">{mensagem}</p>}
            {erro && <p className="produto-feedback erro">{erro}</p>}
          </section>

          <section className="produto-card produto-lista-card">
            <div className="produto-card-heading">
              <div className="produto-heading-icon">▣</div>
              <div>
                <h2>Histórico de movimentações ({movimentacoes.length})</h2>
                <p>Últimas entradas e saídas registradas no estoque.</p>
              </div>
            </div>

            {movimentacoes.length === 0 ? (
              <p className="produto-vazio">Nenhuma movimentação registrada ainda.</p>
            ) : (
              <div className="produto-tabela-wrapper">
                <table className="produto-tabela">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Data</th>
                      <th>Produto</th>
                      <th>Tipo</th>
                      <th>Quantidade</th>
                      <th>Responsável</th>
                      <th>Observação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {movimentacoes.map((m) => (
                      <tr key={m.id_movimentacao}>
                        <td><strong>#{m.id_movimentacao}</strong></td>
                        <td>{new Date(m.data).toLocaleString("pt-BR")}</td>
                        <td><strong>{m.produto?.nome || `Produto #${m.id_produto}`}</strong></td>
                        <td>
                          <span className={`badge-estoque ${m.tipo === "ENTRADA" ? "ok" : "baixo"}`}>
                            {m.tipo}
                          </span>
                        </td>
                        <td><strong>{m.quantidade}</strong> un.</td>
                        <td>{m.usuario?.nome || "Sistema"}</td>
                        <td>{m.observacao || "—"}</td>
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
