import { API_URL, authHeaders, getUsuario } from "../../api";
import { MENU_PRINCIPAL } from "../../menu";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import "../home/home.css";
import "../CadastroProduto/CadastroProduto.css";

export default function CadastroPagamentos() {
  const usuario = getUsuario();
  const [vendas, setVendas] = useState([]);
  const [servicos, setServicos] = useState([]);
  const [pagamentos, setPagamentos] = useState([]);

  const [tipoOrigem, setTipoOrigem] = useState("VENDA");
  const [form, setForm] = useState({
    id_venda: "",
    id_servico: "",
    forma: "PIX",
    valor: "",
    status: "CONFIRMADO",
    observacao: "",
  });

  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function carregarDados() {
    try {
      const [resVen, resSer, resPag] = await Promise.all([
        fetch(`${API_URL}/vendas`, { headers: authHeaders() }),
        fetch(`${API_URL}/servicos`, { headers: authHeaders() }),
        fetch(`${API_URL}/pagamentos`, { headers: authHeaders() }),
      ]);
      const [dadosVen, dadosSer, dadosPag] = await Promise.all([
        resVen.json(),
        resSer.json(),
        resPag.json(),
      ]);
      if (resVen.ok && Array.isArray(dadosVen)) setVendas(dadosVen);
      if (resSer.ok && Array.isArray(dadosSer)) setServicos(dadosSer);
      if (resPag.ok && Array.isArray(dadosPag)) setPagamentos(dadosPag);
    } catch (error) {
      setErro(error.message || "Erro ao carregar pagamentos.");
    }
  }

  useEffect(() => {
    carregarDados();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (name === "id_venda" && value) {
        const v = vendas.find((item) => String(item.id_venda) === String(value));
        if (v) next.valor = Number(v.valor_total);
      }
      if (name === "id_servico" && value) {
        const s = servicos.find((item) => String(item.id_servico) === String(value));
        if (s) next.valor = Number(s.valor);
      }
      if (name === "forma") {
        next.status = value === "BOLETO" ? "PENDENTE" : "CONFIRMADO";
      }
      return next;
    });
    setMensagem("");
    setErro("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setCarregando(true);
    setMensagem("");
    setErro("");

    try {
      const payload = {
        forma: form.forma,
        valor: Number(form.valor),
        status: form.status,
        observacao: form.observacao || undefined,
        ...(tipoOrigem === "VENDA"
          ? { id_venda: Number(form.id_venda) }
          : { id_servico: Number(form.id_servico) }),
      };

      const response = await fetch(`${API_URL}/pagamentos`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Erro ao registrar pagamento.");
      }

      setMensagem("Pagamento registrado com sucesso!");
      setForm({
        id_venda: "",
        id_servico: "",
        forma: "PIX",
        valor: "",
        status: "CONFIRMADO",
        observacao: "",
      });
      await carregarDados();
    } catch (error) {
      setErro(error.message || "Não foi possível registrar o pagamento.");
    } finally {
      setCarregando(false);
    }
  }

  async function handleConfirmarPagamento(id_pagamento) {
    setMensagem("");
    setErro("");
    try {
      const response = await fetch(`${API_URL}/pagamentos/${id_pagamento}/status`, {
        method: "PATCH",
        headers: authHeaders(),
        body: JSON.stringify({ status: "CONFIRMADO" }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Erro ao confirmar pagamento.");
      setMensagem(`Pagamento #${id_pagamento} confirmado (baixa realizada)!`);
      await carregarDados();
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
              className={`menu-item ${item.rota === "/CadastroPagamentos" ? "active" : ""}`}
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
            <strong>Pagamentos</strong>
          </div>
          <div className="topbar-right">
            <span className="status-dot"></span>
            <span>Sistema online</span>
            <div className="topbar-avatar">{usuario?.nome?.[0] || "A"}</div>
          </div>
        </header>

        <div className="produto-page">
          <section className="produto-banner">
            <span>CONTROLE FINANCEIRO</span>
            <h1>Registro e Baixa de Pagamentos</h1>
            <p>Registre recebimentos de vendas ou serviços e dê baixa em pagamentos pendentes.</p>
          </section>

          <section className="produto-card">
            <div className="produto-card-heading">
              <div className="produto-heading-icon">◈</div>
              <div>
                <h2>Novo pagamento</h2>
                <p>Vincule o pagamento a uma Venda ou Ordem de Serviço.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="produto-form">
              <div className="produto-campos">
                <label className="produto-campo">
                  <span>Origem do pagamento</span>
                  <select
                    value={tipoOrigem}
                    onChange={(e) => {
                      setTipoOrigem(e.target.value);
                      setForm((prev) => ({ ...prev, id_venda: "", id_servico: "", valor: "" }));
                    }}
                    style={{ minHeight: "47px", padding: "10px 14px", borderRadius: "10px", border: "1px solid #e2dee8" }}
                  >
                    <option value="VENDA">Venda de Produtos</option>
                    <option value="SERVICO">Ordem de Serviço</option>
                  </select>
                </label>

                {tipoOrigem === "VENDA" ? (
                  <label className="produto-campo">
                    <span>Venda</span>
                    <select
                      name="id_venda"
                      value={form.id_venda}
                      onChange={handleChange}
                      required
                      style={{ minHeight: "47px", padding: "10px 14px", borderRadius: "10px", border: "1px solid #e2dee8" }}
                    >
                      <option value="">Selecione a venda</option>
                      {vendas.map((v) => (
                        <option key={v.id_venda} value={v.id_venda}>
                          Venda #{v.id_venda} — {v.cliente?.nome} (R$ {Number(v.valor_total).toFixed(2)})
                        </option>
                      ))}
                    </select>
                  </label>
                ) : (
                  <label className="produto-campo">
                    <span>Serviço</span>
                    <select
                      name="id_servico"
                      value={form.id_servico}
                      onChange={handleChange}
                      required
                      style={{ minHeight: "47px", padding: "10px 14px", borderRadius: "10px", border: "1px solid #e2dee8" }}
                    >
                      <option value="">Selecione o serviço</option>
                      {servicos.map((s) => (
                        <option key={s.id_servico} value={s.id_servico}>
                          OS #{s.id_servico} — {s.tipo_servico} ({s.cliente?.nome} - R$ {Number(s.valor).toFixed(2)})
                        </option>
                      ))}
                    </select>
                  </label>
                )}

                <label className="produto-campo">
                  <span>Forma de pagamento</span>
                  <select
                    name="forma"
                    value={form.forma}
                    onChange={handleChange}
                    required
                    style={{ minHeight: "47px", padding: "10px 14px", borderRadius: "10px", border: "1px solid #e2dee8" }}
                  >
                    <option value="PIX">PIX</option>
                    <option value="DINHEIRO">Dinheiro</option>
                    <option value="CARTAO_CREDITO">Cartão de Crédito</option>
                    <option value="CARTAO_DEBITO">Cartão de Débito</option>
                    <option value="BOLETO">Boleto Bancário</option>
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
                  <span>Status inicial</span>
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    style={{ minHeight: "47px", padding: "10px 14px", borderRadius: "10px", border: "1px solid #e2dee8" }}
                  >
                    <option value="CONFIRMADO">CONFIRMADO (Pago)</option>
                    <option value="PENDENTE">PENDENTE (A receber)</option>
                  </select>
                </label>

                <label className="produto-campo">
                  <span>Observação (opcional)</span>
                  <input
                    type="text"
                    name="observacao"
                    value={form.observacao}
                    onChange={handleChange}
                    placeholder="Ex.: Comprovante PIX enviado"
                  />
                </label>
              </div>

              <div className="produto-acoes">
                <button type="submit" disabled={carregando}>
                  {carregando ? "Salvando..." : "Registrar pagamento →"}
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
                <h2>Pagamentos registrados ({pagamentos.length})</h2>
                <p>Confirme recebimentos pendentes com um clique.</p>
              </div>
            </div>

            {pagamentos.length === 0 ? (
              <p className="produto-vazio">Nenhum pagamento registrado ainda.</p>
            ) : (
              <div className="produto-tabela-wrapper">
                <table className="produto-tabela">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Referência</th>
                      <th>Cliente</th>
                      <th>Forma</th>
                      <th>Valor</th>
                      <th>Status</th>
                      <th>Ação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagamentos.map((p) => {
                      const ref = p.id_venda ? `Venda #${p.id_venda}` : `Serviço #${p.id_servico}`;
                      const cli = p.venda?.cliente?.nome || p.servico?.cliente?.nome || "—";
                      return (
                        <tr key={p.id_pagamento}>
                          <td><strong>#{p.id_pagamento}</strong></td>
                          <td>{ref}</td>
                          <td>{cli}</td>
                          <td>{p.forma}</td>
                          <td>
                            <strong>
                              {Number(p.valor).toLocaleString("pt-BR", {
                                style: "currency",
                                currency: "BRL",
                              })}
                            </strong>
                          </td>
                          <td>
                            <span className={`badge-estoque ${p.status === "CONFIRMADO" ? "ok" : "baixo"}`}>
                              {p.status}
                            </span>
                          </td>
                          <td>
                            {p.status === "PENDENTE" ? (
                              <button
                                type="button"
                                onClick={() => handleConfirmarPagamento(p.id_pagamento)}
                                style={{
                                  padding: "6px 12px",
                                  borderRadius: "8px",
                                  border: "1px solid #b7e4c7",
                                  background: "#e5f5ed",
                                  color: "#267342",
                                  fontWeight: 700,
                                  cursor: "pointer",
                                }}
                              >
                                Dar Baixa
                              </button>
                            ) : (
                              <span style={{ color: "#898398", fontSize: "12px" }}>Concluído</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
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
