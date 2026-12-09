import { API_URL, authHeaders, getUsuario } from "../../api";
import { MENU_PRINCIPAL } from "../../menu";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import "../home/home.css";
import "./CadastroItem_Venda.css";

function CadastroItem_Venda() {
  const usuario = getUsuario();
  const formularioInicial = {
    quantidade: "1",
    valor_unitario: "",
    id_venda: "",
    id_produto: "",
  };

  const [form, setForm] = useState(formularioInicial);
  const [vendas, setVendas] = useState([]);
  const [produtos, setProdutos] = useState([]);
  const [itens, setItens] = useState([]);
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState(false);
  const [carregando, setCarregando] = useState(false);

  async function carregarDados() {
    try {
      const [resVen, resProd, resItens] = await Promise.all([
        fetch(`${API_URL}/vendas`, { headers: authHeaders() }),
        fetch(`${API_URL}/produtos`, { headers: authHeaders() }),
        fetch(`${API_URL}/itens-venda`, { headers: authHeaders() }),
      ]);
      const [dadosVen, dadosProd, dadosItens] = await Promise.all([
        resVen.json(),
        resProd.json(),
        resItens.json(),
      ]);
      if (resVen.ok && Array.isArray(dadosVen)) setVendas(dadosVen);
      if (resProd.ok && Array.isArray(dadosProd)) setProdutos(dadosProd);
      if (resItens.ok && Array.isArray(dadosItens)) setItens(dadosItens);
    } catch (error) {
      setErro(true);
      setMensagem(error.message || "Erro ao carregar dados.");
    }
  }

  useEffect(() => {
    carregarDados();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (name === "id_produto" && value) {
        const prod = produtos.find((p) => String(p.id_produto) === String(value));
        if (prod) next.valor_unitario = Number(prod.preco_venda);
      }
      return next;
    });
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

    if (!form.id_venda || !form.id_produto) {
      setErro(true);
      setMensagem("Selecione a venda e o produto.");
      return;
    }

    setCarregando(true);

    try {
      const response = await fetch(`${API_URL}/itens-venda`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          quantidade: Number(form.quantidade),
          valor_unitario: Number(form.valor_unitario),
          id_venda: Number(form.id_venda),
          id_produto: Number(form.id_produto),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || data.erro || "Erro ao cadastrar item de venda."
        );
      }

      setMensagem("Item adicionado à venda e total atualizado com sucesso!");
      setForm(formularioInicial);
      await carregarDados();
    } catch (error) {
      setErro(true);
      setMensagem(error.message || "Não foi possível cadastrar o item.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="dashboard item-venda-dashboard">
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
            <div className="profile-avatar">{usuario?.nome?.[0] || "A"}</div>
            <div>
              <strong>{usuario?.nome || "Administrador"}</strong>
              <span>{usuario?.perfil || "Gestor do sistema"}</span>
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
            <div className="topbar-avatar">{usuario?.nome?.[0] || "A"}</div>
          </div>
        </header>

        <div className="item-venda-content">
          <section className="item-venda-banner">
            <div>
              <span className="item-venda-banner-tag">CONTROLE COMERCIAL</span>
              <h1>Cadastro de Itens de Venda</h1>
              <p>
                Adicione produtos extras a uma venda já existente selecionando pelos IDs cadastrados.
              </p>
            </div>
            <div className="item-venda-banner-icon">▤</div>
          </section>

          <section className="item-venda-card">
            <div className="item-venda-card-heading">
              <div className="item-venda-heading-icon">+</div>
              <div>
                <h2>Dados do item</h2>
                <p>Selecione a venda e o produto desejado.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="item-venda-fields">
                <div className="item-venda-field">
                  <label htmlFor="id_venda">Venda</label>
                  <select
                    id="id_venda"
                    name="id_venda"
                    value={form.id_venda}
                    onChange={handleChange}
                    required
                    style={{ minHeight: "46px", padding: "10px 14px", borderRadius: "10px", border: "1px solid #e2dee8" }}
                  >
                    <option value="">Selecione a venda</option>
                    {vendas.map((v) => (
                      <option key={v.id_venda} value={v.id_venda}>
                        Venda #{v.id_venda} — {v.cliente?.nome} (Total: R$ {Number(v.valor_total).toFixed(2)})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="item-venda-field">
                  <label htmlFor="id_produto">Produto</label>
                  <select
                    id="id_produto"
                    name="id_produto"
                    value={form.id_produto}
                    onChange={handleChange}
                    required
                    style={{ minHeight: "46px", padding: "10px 14px", borderRadius: "10px", border: "1px solid #e2dee8" }}
                  >
                    <option value="">Selecione o produto</option>
                    {produtos.map((p) => (
                      <option key={p.id_produto} value={p.id_produto}>
                        ID #{p.id_produto} — {p.nome} (Estoque: {p.quantidade_estoque})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="item-venda-field">
                  <label htmlFor="quantidade">Quantidade</label>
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
                  <label htmlFor="valor_unitario">Valor unitário (R$)</label>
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
              </div>

              {mensagem && (
                <p
                  className={`item-venda-message ${
                    erro ? "item-venda-error" : "item-venda-success"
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

          <section className="item-venda-card" style={{ marginTop: "24px" }}>
            <div className="item-venda-card-heading">
              <div className="item-venda-heading-icon">▣</div>
              <div>
                <h2>Itens registrados ({itens.length})</h2>
                <p>Itens vinculados às vendas.</p>
              </div>
            </div>

            {itens.length === 0 ? (
              <p style={{ textAlign: "center", color: "#898398", padding: "20px" }}>
                Nenhum item de venda encontrado.
              </p>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table className="produto-tabela">
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>Venda</th>
                      <th>Produto</th>
                      <th>Qtd</th>
                      <th>Valor Unit.</th>
                      <th>Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {itens.map((it) => (
                      <tr key={it.id_item_venda}>
                        <td><strong>#{it.id_item_venda}</strong></td>
                        <td>Venda #{it.id_venda}</td>
                        <td>ID #{it.id_produto} — {it.produto?.nome}</td>
                        <td>{it.quantidade}</td>
                        <td>R$ {Number(it.valor_unitario).toFixed(2)}</td>
                        <td><strong>R$ {(it.quantidade * Number(it.valor_unitario)).toFixed(2)}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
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
