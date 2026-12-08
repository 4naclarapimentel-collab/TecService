
import React from "react";
import { Link } from "react-router-dom";
import "./home.css";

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

export function Home() {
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
          {menu.map((item, index) => (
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
            <div className="profile-avatar">T</div>
            <div>
              <strong>TecService</strong>
              <span>Área administrativa</span>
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
            <div className="topbar-avatar">T</div>
          </div>
        </header>

        <section className="welcome-section">
          <div>
            <span className="welcome-tag">PAINEL ADMINISTRATIVO</span>
            <h2>Bem-vindo ao TecService!</h2>
            <p>
              Acompanhe as informações e gerencie sua empresa
              em um só lugar.
            </p>
          </div>
          <div className="welcome-decoration">T</div>
        </section>

        <section className="section-heading">
          <div>
            <h2>Resumo do sistema</h2>
            <p>Indicadores gerais da sua gestão</p>
          </div>
        </section>

        <section className="stats-grid">
          <article className="stat-card">
            <div className="stat-top">
              <span>Clientes cadastrados</span>
              <div className="stat-icon purple">♙</div>
            </div>
            <strong>—</strong>
            <small>Dados disponíveis após integração</small>
          </article>

          <article className="stat-card">
            <div className="stat-top">
              <span>Vendas realizadas</span>
              <div className="stat-icon gold">↗</div>
            </div>
            <strong>—</strong>
            <small>Dados disponíveis após integração</small>
          </article>

          <article className="stat-card">
            <div className="stat-top">
              <span>Produtos cadastrados</span>
              <div className="stat-icon blue">▣</div>
            </div>
            <strong>—</strong>
            <small>Dados disponíveis após integração</small>
          </article>

          <article className="stat-card">
            <div className="stat-top">
              <span>Serviços cadastrados</span>
              <div className="stat-icon green">⚙</div>
            </div>
            <strong>—</strong>
            <small>Dados disponíveis após integração</small>
          </article>
        </section>

        <section className="dashboard-content">
          <article className="panel sales-panel">
            <div className="panel-heading">
              <div>
                <h3>Desempenho de vendas</h3>
                <p>Acompanhamento das movimentações</p>
              </div>
              <span className="panel-period">Visão geral</span>
            </div>

            <div className="empty-chart">
              <div className="chart-symbol">▥</div>
              <strong>Seu gráfico aparecerá aqui</strong>
              <p>
                Os dados serão exibidos quando conectarmos
                o painel ao banco de dados.
              </p>
            </div>
          </article>

          <article className="panel activity-panel">
            <div className="panel-heading">
              <div>
                <h3>Atividades recentes</h3>
                <p>Últimas movimentações do sistema</p>
              </div>
            </div>

            <div className="empty-activity">
              <div className="activity-symbol">◷</div>
              <strong>Nenhuma atividade exibida</strong>
              <p>As movimentações aparecerão aqui.</p>
            </div>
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
            {menu.slice(1).map((item) => (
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
