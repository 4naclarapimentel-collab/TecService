import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_URL, authHeaders, getUsuario } from "../../api";
import { MENU_PRINCIPAL } from "../../menu";
import "./home.css";

export function Home() {
  const usuario = getUsuario();
  const [resumo, setResumo] = useState({
    clientes: 0,
    vendasQtd: 0,
    vendasValor: 0,
    produtos: 0,
    estoqueBaixo: 0,
    servicos: 0,
    boletosPendentes: 0,
  });
  const [ultimasVendas, setUltimasVendas] = useState([]);
  const [ultimosServicos, setUltimosServicos] = useState([]);

  useEffect(() => {
    async function carregarResumo() {
      try {
        const [resCli, resVen, resProd, resSer, resBol] = await Promise.all([
          fetch(`${API_URL}/clientes`, { headers: authHeaders() }),
          fetch(`${API_URL}/vendas`, { headers: authHeaders() }),
          fetch(`${API_URL}/produtos`, { headers: authHeaders() }),
          fetch(`${API_URL}/servicos`, { headers: authHeaders() }),
          fetch(`${API_URL}/boletos`, { headers: authHeaders() }),
        ]);

        const [clientes, vendas, produtos, servicos, boletos] = await Promise.all([
          resCli.ok ? resCli.json() : [],
          resVen.ok ? resVen.json() : [],
          resProd.ok ? resProd.json() : [],
          resSer.ok ? resSer.json() : [],
          resBol.ok ? resBol.json() : [],
        ]);

        const arrCli = Array.isArray(clientes) ? clientes : [];
        const arrVen = Array.isArray(vendas) ? vendas : [];
        const arrProd = Array.isArray(produtos) ? produtos : [];
        const arrSer = Array.isArray(servicos) ? servicos : [];
        const arrBol = Array.isArray(boletos) ? boletos : [];

        const totalVendasValor = arrVen.reduce((acc, v) => acc + Number(v.valor_total || 0), 0);
        const qtdEstoqueBaixo = arrProd.filter(
          (p) => Number(p.quantidade_estoque) <= Number(p.estoque_minimo)
        ).length;
        const qtdBoletosPendentes = arrBol.filter(
          (b) => b.pagamento?.status === "PENDENTE"
        ).length;

        setResumo({
          clientes: arrCli.length,
          vendasQtd: arrVen.length,
          vendasValor: totalVendasValor,
          produtos: arrProd.length,
          estoqueBaixo: qtdEstoqueBaixo,
          servicos: arrSer.length,
          boletosPendentes: qtdBoletosPendentes,
        });

        setUltimasVendas(arrVen.slice(0, 5));
        setUltimosServicos(arrSer.slice(0, 5));
      } catch (err) {
        console.error("Erro ao carregar indicadores:", err);
      }
    }

    carregarResumo();
  }, []);

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-symbol">T</div>
          <div>
            <h2>TecService</h2>
            <span>GESTÃO INTELIGENTE</span>
          </div>
        </div>

        <div className="menu-label">MENU PRINCIPAL</div>

        <nav className="sidebar-menu">
          {MENU_PRINCIPAL.map((item, index) => (
            <Link
              key={item.rota}
              to={item.rota}
              className={`menu-item ${index === 0 ? "active" : ""}`}
            >
              <span className="menu-icon">{item.icone}</span>
              {item.titulo}
            </Link>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-profile">
            <div className="profile-avatar">{usuario?.nome?.[0] || "T"}</div>
            <div>
              <strong>{usuario?.nome || "TecService"}</strong>
              <span>{usuario?.perfil || "Área administrativa"}</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="topbar">
          <div>
            <span className="breadcrumb">Painel / Visão geral</span>
            <h1>Visão geral</h1>
          </div>

          <div className="topbar-right">
            <span className="status-dot"></span>
            <span>Sistema online</span>
            <div className="topbar-avatar">{usuario?.nome?.[0] || "T"}</div>
          </div>
        </header>

        <section className="welcome-section">
          <div>
            <span className="welcome-tag">PAINEL ADMINISTRATIVO</span>
            <h2>Bem-vindo ao TecService{usuario?.nome ? `, ${usuario.nome}` : ""}!</h2>
            <p>
              Acompanhe em tempo real os indicadores comerciais, estoque e ordens de serviço.
            </p>
          </div>
          <div className="welcome-decoration">T</div>
        </section>

        <section className="section-heading">
          <div>
            <h2>Resumo do sistema</h2>
            <p>Indicadores atualizados diretamente do banco de dados</p>
          </div>
        </section>

        <section className="stats-grid">
          <article className="stat-card">
            <div className="stat-top">
              <span>Clientes cadastrados</span>
              <div className="stat-icon purple">♙</div>
            </div>
            <strong>{resumo.clientes}</strong>
            <small>Base ativa de clientes</small>
          </article>

          <article className="stat-card">
            <div className="stat-top">
              <span>Faturamento em vendas</span>
              <div className="stat-icon gold">↗</div>
            </div>
            <strong style={{ fontSize: "22px" }}>
              {resumo.vendasValor.toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
              })}
            </strong>
            <small>{resumo.vendasQtd} venda(s) registrada(s)</small>
          </article>

          <article className="stat-card">
            <div className="stat-top">
              <span>Produtos no catálogo</span>
              <div className="stat-icon blue">▣</div>
            </div>
            <strong>{resumo.produtos}</strong>
            <small>
              {resumo.estoqueBaixo > 0
                ? `${resumo.estoqueBaixo} com estoque baixo!`
                : "Todos com estoque normal"}
            </small>
          </article>

          <article className="stat-card">
            <div className="stat-top">
              <span>Ordens de serviço</span>
              <div className="stat-icon green">⚙</div>
            </div>
            <strong>{resumo.servicos}</strong>
            <small>{resumo.boletosPendentes} boleto(s) pendente(s)</small>
          </article>
        </section>

        <section className="dashboard-content">
          <article className="panel sales-panel">
            <div className="panel-heading">
              <div>
                <h3>Últimas vendas realizadas</h3>
                <p>Movimentações comerciais recentes</p>
              </div>
              <Link to="/CadastroVendas" className="panel-period" style={{ textDecoration: "none" }}>
                Ver todas
              </Link>
            </div>

            {ultimasVendas.length === 0 ? (
              <div className="empty-chart">
                <div className="chart-symbol">▥</div>
                <strong>Nenhuma venda registrada ainda</strong>
                <p>Cadastre uma venda para visualizar o resumo aqui.</p>
              </div>
            ) : (
              <div style={{ marginTop: "14px", overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
                  <thead>
                    <tr style={{ borderBottom: "1px solid #eeeaf3", textAlign: "left", color: "#777186" }}>
                      <th style={{ padding: "8px" }}>#</th>
                      <th style={{ padding: "8px" }}>Cliente</th>
                      <th style={{ padding: "8px" }}>Data</th>
                      <th style={{ padding: "8px" }}>Valor</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ultimasVendas.map((v) => (
                      <tr key={v.id_venda} style={{ borderBottom: "1px solid #f7f6fb" }}>
                        <td style={{ padding: "8px" }}><strong>#{v.id_venda}</strong></td>
                        <td style={{ padding: "8px" }}>{v.cliente?.nome || `Cliente #${v.id_cliente}`}</td>
                        <td style={{ padding: "8px" }}>
                          {new Date(v.data_venda).toLocaleDateString("pt-BR", { timeZone: "UTC" })}
                        </td>
                        <td style={{ padding: "8px" }}>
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
          </article>

          <article className="panel activity-panel">
            <div className="panel-heading">
              <div>
                <h3>Serviços recentes</h3>
                <p>Últimos agendamentos e ordens</p>
              </div>
            </div>

            {ultimosServicos.length === 0 ? (
              <div className="empty-activity">
                <div className="activity-symbol">◷</div>
                <strong>Nenhum serviço cadastrado</strong>
                <p>Os serviços aparecerão aqui.</p>
              </div>
            ) : (
              <div style={{ marginTop: "14px", display: "flex", flexDirection: "column", gap: "10px" }}>
                {ultimosServicos.map((s) => (
                  <div
                    key={s.id_servico}
                    style={{
                      padding: "10px 12px",
                      borderRadius: "9px",
                      border: "1px solid #eeeaf3",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      fontSize: "12px",
                    }}
                  >
                    <div>
                      <strong>{s.tipo_servico}</strong>
                      <div style={{ color: "#898398", fontSize: "11px" }}>
                        {s.cliente?.nome || `Cliente #${s.id_cliente}`}
                      </div>
                    </div>
                    <span style={{ fontWeight: 700, color: "#4c1686" }}>{s.status}</span>
                  </div>
                ))}
              </div>
            )}
          </article>
        </section>

        <section className="panel quick-panel">
          <div className="panel-heading">
            <div>
              <h3>Acesso rápido</h3>
              <p>Escolha o módulo que deseja acessar</p>
            </div>
          </div>

          <div className="quick-links">
            {MENU_PRINCIPAL.slice(1).map((item) => (
              <Link to={item.rota} key={item.rota} className="quick-link">
                <span>{item.icone}</span>
                {item.titulo}
                <b>→</b>
              </Link>
            ))}
          </div>
        </section>

        <footer className="dashboard-footer">
          TecService © 2026 — Sistema de Gestão Empresarial
        </footer>
      </main>
    </div>
  );
}
