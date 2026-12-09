import { API_URL, authHeaders, getUsuario } from "../../api";
import { MENU_PRINCIPAL } from "../../menu";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import "../home/home.css";
import "./CadastroVendas.css";

function CadastroVendas() {
  const usuario = getUsuario();
  const [clientes, setClientes] = useState([]);
  const [produtos, setProdutos] = useState([]);
  const [vendas, setVendas] = useState([]);

  const [idCliente, setIdCliente] = useState("");
  const [tipoVenda, setTipoVenda] = useState("PIX");
  const [dataVenda, setDataVenda] = useState(() => new Date().toISOString().slice(0, 10));
  const [itensCarrinho, setItensCarrinho] = useState([
    { id_produto: "", quantidade: 1, valor_unitario: "" },
  ]);

  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function carregarDados() {
    try {
      const [resCli, resProd, resVen] = await Promise.all([
        fetch(`${API_URL}/clientes`, { headers: authHeaders() }),
        fetch(`${API_URL}/produtos`, { headers: authHeaders() }),
        fetch(`${API_URL}/vendas`, { headers: authHeaders() }),
      ]);

      const [dadosCli, dadosProd, dadosVen] = await Promise.all([
        resCli.json(),
        resProd.json(),
        resVen.json(),
      ]);

      if (resCli.ok && Array.isArray(dadosCli)) setClientes(dadosCli);
      if (resProd.ok && Array.isArray(dadosProd)) setProdutos(dadosProd);
      if (resVen.ok && Array.isArray(dadosVen)) setVendas(dadosVen);
    } catch (error) {
      setErro(error.message || "Erro ao carregar dados.");
    }
  }

  useEffect(() => {
    carregarDados();
  }, []);

  function handleItemChange(index, field, value) {
    setItensCarrinho((prev) =>
      prev.map((item, i) => {
        if (i !== index) return item;
        const atualizado = { ...item, [field]: value };
        if (field === "id_produto") {
          const prod = produtos.find((p) => String(p.id_produto) === String(value));
          atualizado.valor_unitario = prod ? Number(prod.preco_venda) : "";
        }
        return atualizado;
      })
    );
    setMensagem("");
    setErro("");
  }

  function adicionarLinhaItem() {
    setItensCarrinho((prev) => [
      ...prev,
      { id_produto: "", quantidade: 1, valor_unitario: "" },
    ]);
  }

  function removerLinhaItem(index) {
    if (itensCarrinho.length === 1) return;
    setItensCarrinho((prev) => prev.filter((_, i) => i !== index));
  }

  const valorTotalCalculado = itensCarrinho.reduce((acc, item) => {
    const qtd = Number(item.quantidade) || 0;
    const unit = Number(item.valor_unitario) || 0;
    return acc + qtd * unit;
  }, 0);

  async function handleSubmit(event) {
    event.preventDefault();
    setMensagem("");
    setErro("");

    if (!idCliente) {
      setErro("Selecione um cliente.");
      return;
    }

    if (!tipoVenda) {
      setErro("Selecione o tipo de venda / forma de pagamento.");
      return;
    }

    const itensValidos = itensCarrinho.filter(
      (i) => i.id_produto && Number(i.quantidade) > 0
    );

    if (itensValidos.length === 0) {
      setErro("Adicione pelo menos um produto válido à venda.");
      return;
    }

    setCarregando(true);

    try {
      // 1. Cria a venda no backend
      const response = await fetch(`${API_URL}/vendas`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          id_cliente: Number(idCliente),
          data_venda: dataVenda,
          valor_total: Number(valorTotalCalculado.toFixed(2)),
          itens: itensValidos.map((i) => ({
            id_produto: Number(i.id_produto),
            quantidade: Number(i.quantidade),
            valor_unitario: Number(i.valor_unitario),
          })),
        }),
      });

      const vendaCriada = await response.json();

      if (!response.ok) {
        throw new Error(vendaCriada.error || vendaCriada.erro || "Erro ao cadastrar venda.");
      }

      // 2. Se escolheu uma forma de pagamento (PIX, Dinheiro, Cartão, Boleto), já registra o pagamento automaticamente!
      let avisoExtra = "";
      if (tipoVenda !== "A_DEFINIR") {
        const statusInicial = tipoVenda === "BOLETO" ? "PENDENTE" : "CONFIRMADO";
        const respPag = await fetch(`${API_URL}/pagamentos`, {
          method: "POST",
          headers: authHeaders(),
          body: JSON.stringify({
            id_venda: vendaCriada.id_venda,
            forma: tipoVenda,
            valor: Number(valorTotalCalculado.toFixed(2)),
            status: statusInicial,
            observacao: `Gerado automaticamente na Venda #${vendaCriada.id_venda}`,
          }),
        });
        if (respPag.ok) {
          avisoExtra =
            tipoVenda === "BOLETO"
              ? " Pagamento via BOLETO criado como PENDENTE (você já pode emitir o boleto na aba Boletos!)."
              : ` Pagamento via ${tipoVenda} confirmado automaticamente.`;
        }
      }

      setMensagem(
        `Venda #${vendaCriada.id_venda} registrada e estoque atualizado com sucesso!${avisoExtra}`
      );
      setIdCliente("");
      setTipoVenda("PIX");
      setItensCarrinho([{ id_produto: "", quantidade: 1, valor_unitario: "" }]);
      await carregarDados();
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
              className={`menu-item ${item.rota === "/CadastroVendas" ? "active" : ""}`}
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
            <div className="topbar-avatar">{usuario?.nome?.[0] || "A"}</div>
          </div>
        </header>

        <div className="venda-page">
          <section className="venda-banner">
            <div>
              <span className="venda-banner-tag">CONTROLE COMERCIAL</span>
              <h1>Registro e Histórico de Vendas</h1>
              <p>
                Selecione o cliente, o tipo de venda/pagamento e os produtos vendidos; o sistema calcula o total e dá baixa automática no estoque.
              </p>
            </div>
          </section>

          <section className="venda-card">
            <header className="venda-header">
              <div className="venda-heading-icon">+</div>
              <div>
                <h2>Nova venda</h2>
                <p>Preencha o cliente, o tipo de venda e adicione os itens vendidos.</p>
              </div>
            </header>

            <form onSubmit={handleSubmit} className="venda-form">
              <div className="venda-campos" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
                <label className="venda-campo">
                  <span>Cliente</span>
                  <select
                    value={idCliente}
                    onChange={(e) => setIdCliente(e.target.value)}
                    required
                    style={{ minHeight: "47px", padding: "10px 14px", borderRadius: "10px", border: "1px solid #e2dee8", background: "#fdfcfe" }}
                  >
                    <option value="">Selecione um cliente</option>
                    {clientes.map((cli) => (
                      <option key={cli.id_cliente} value={cli.id_cliente}>
                        ID #{cli.id_cliente} — {cli.nome} ({cli.documento})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="venda-campo">
                  <span>Tipo de venda / Pagamento</span>
                  <select
                    value={tipoVenda}
                    onChange={(e) => setTipoVenda(e.target.value)}
                    required
                    style={{ minHeight: "47px", padding: "10px 14px", borderRadius: "10px", border: "1px solid #e2dee8", background: "#fdfcfe" }}
                  >
                    <option value="PIX">À Vista — PIX</option>
                    <option value="DINHEIRO">À Vista — Dinheiro</option>
                    <option value="CARTAO_DEBITO">Cartão de Débito</option>
                    <option value="CARTAO_CREDITO">Cartão de Crédito</option>
                    <option value="BOLETO">A Prazo — Boleto Bancário</option>
                    <option value="A_DEFINIR">Somente registrar venda (pagar depois)</option>
                  </select>
                </label>

                <label className="venda-campo">
                  <span>Data da venda</span>
                  <input
                    type="date"
                    value={dataVenda}
                    onChange={(e) => setDataVenda(e.target.value)}
                    required
                  />
                </label>
              </div>

              <div style={{ marginTop: "22px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                  <strong style={{ fontSize: "14px", color: "#301052" }}>Itens da venda</strong>
                  <button
                    type="button"
                    onClick={adicionarLinhaItem}
                    style={{ padding: "8px 14px", borderRadius: "8px", border: "1px solid #4c1686", background: "#f4eff9", color: "#4c1686", fontWeight: 700, cursor: "pointer" }}
                  >
                    + Adicionar item
                  </button>
                </div>

                {itensCarrinho.map((item, idx) => (
                  <div
                    key={idx}
                    style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr auto", gap: "10px", marginBottom: "10px", alignItems: "end" }}
                  >
                    <label className="venda-campo">
                      <span>Produto</span>
                      <select
                        value={item.id_produto}
                        onChange={(e) => handleItemChange(idx, "id_produto", e.target.value)}
                        required
                        style={{ minHeight: "44px", padding: "10px", borderRadius: "10px", border: "1px solid #e2dee8", background: "#fdfcfe" }}
                      >
                        <option value="">Selecione o produto</option>
                        {produtos.map((p) => (
                          <option key={p.id_produto} value={p.id_produto}>
                            ID #{p.id_produto} — {p.nome} (Estoque: {p.quantidade_estoque})
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="venda-campo">
                      <span>Quantidade</span>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={item.quantidade}
                        onChange={(e) => handleItemChange(idx, "quantidade", e.target.value)}
                        required
                      />
                    </label>

                    <label className="venda-campo">
                      <span>Valor unitário (R$)</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.valor_unitario}
                        onChange={(e) => handleItemChange(idx, "valor_unitario", e.target.value)}
                        required
                      />
                    </label>

                    <button
                      type="button"
                      onClick={() => removerLinhaItem(idx)}
                      disabled={itensCarrinho.length === 1}
                      style={{ height: "44px", padding: "0 12px", borderRadius: "10px", border: "1px solid #f3c6c6", background: "#fff5f5", color: "#b42318", cursor: "pointer" }}
                    >
                      Remover
                    </button>
                  </div>
                ))}
              </div>

              <div className="venda-resumo">
                <div className="venda-resumo-icone">
                  <span>R$</span>
                </div>
                <div>
                  <span>Total calculado da venda</span>
                  <strong>
                    {valorTotalCalculado.toLocaleString("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    })}
                  </strong>
                </div>
              </div>

              {mensagem && <p className="venda-feedback sucesso" role="status">{mensagem}</p>}
              {erro && <p className="venda-feedback erro" role="alert">{erro}</p>}

              <div className="venda-acoes">
                <button type="submit" disabled={carregando}>
                  {carregando ? "Registrando..." : "Registrar venda →"}
                </button>
              </div>
            </form>
          </section>

          <section className="venda-card" style={{ marginTop: "24px" }}>
            <header className="venda-header">
              <div className="venda-heading-icon">↗</div>
              <div>
                <h2>Vendas realizadas ({vendas.length})</h2>
                <p>Histórico recente de vendas cadastradas no sistema.</p>
              </div>
            </header>

            {vendas.length === 0 ? (
              <p style={{ color: "#898398", textAlign: "center", padding: "20px" }}>
                Nenhuma venda registrada ainda.
              </p>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table className="produto-tabela">
                  <thead>
                    <tr>
                      <th>ID Venda</th>
                      <th>Cliente</th>
                      <th>Data</th>
                      <th>Pagamento</th>
                      <th>Itens</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {vendas.map((v) => (
                      <tr key={v.id_venda}>
                        <td><strong>#{v.id_venda}</strong></td>
                        <td>{v.cliente?.nome || `Cliente #${v.id_cliente}`}</td>
                        <td>{new Date(v.data_venda).toLocaleDateString("pt-BR", { timeZone: "UTC" })}</td>
                        <td>{v.pagamentos?.[0]?.forma || "A definir"}</td>
                        <td>{v.itens?.length || 0} item(ns)</td>
                        <td>
                          <strong>
                            {Number(v.valor_total).toLocaleString("pt-BR", {
                              style: "currency",
                              currency: "BRL",
                            })}
                          </strong>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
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
