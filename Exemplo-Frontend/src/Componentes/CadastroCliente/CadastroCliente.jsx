import { API_URL, authHeaders, getUsuario } from "../../api";
import { MENU_PRINCIPAL } from "../../menu";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import "../home/home.css";
import "./CadastroCliente.css";

const formularioInicial = {
  tipo: "PESSOA_FISICA",
  nome: "",
  cpf: "",
  telefone: "",
  email: "",
  endereco: "",
};

function CadastroCliente() {
  const usuario = getUsuario();
  const [form, setForm] = useState(formularioInicial);
  const [clientes, setClientes] = useState([]);
  const [busca, setBusca] = useState("");
  const [carregandoLista, setCarregandoLista] = useState(true);
  const [mensagem, setMensagem] = useState("");
  const [ultimoIdCadastrado, setUltimoIdCadastrado] = useState(null);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function carregarClientes() {
    setCarregandoLista(true);
    try {
      const response = await fetch(`${API_URL}/clientes`, {
        headers: authHeaders(),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Erro ao carregar clientes.");
      }
      setClientes(Array.isArray(data) ? data : []);
    } catch (error) {
      setErro(error.message || "Não foi possível carregar os clientes.");
    } finally {
      setCarregandoLista(false);
    }
  }

  useEffect(() => {
    carregarClientes();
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
    setUltimoIdCadastrado(null);

    try {
      const response = await fetch(`${API_URL}/clientes`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          tipo: form.tipo,
          nome: form.nome,
          documento: form.cpf,
          telefone: form.telefone,
          email: form.email,
          endereco: form.endereco,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Erro ao cadastrar cliente.");
      }

      const idGerado = data.id_cliente;
      setUltimoIdCadastrado(idGerado);
      setMensagem(
        `Cliente "${data.nome}" cadastrado com sucesso! ID do cliente: #${idGerado}`
      );
      setForm(formularioInicial);
      await carregarClientes();
    } catch (error) {
      setErro(error.message || "Não foi possível conectar ao servidor.");
    } finally {
      setCarregando(false);
    }
  }

  async function handleExcluir(id_cliente, nome) {
    if (!window.confirm(`Deseja realmente excluir o cliente "${nome}"?`)) return;
    setMensagem("");
    setErro("");
    try {
      const response = await fetch(`${API_URL}/clientes/${id_cliente}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Erro ao excluir cliente.");
      }
      setMensagem("Cliente excluído com sucesso!");
      await carregarClientes();
    } catch (error) {
      setErro(error.message || "Não foi possível excluir o cliente.");
    }
  }

  const clientesFiltrados = clientes.filter((c) => {
    const termo = busca.toLowerCase();
    return (
      c.nome?.toLowerCase().includes(termo) ||
      c.documento?.toLowerCase().includes(termo) ||
      c.email?.toLowerCase().includes(termo) ||
      String(c.id_cliente) === termo
    );
  });

  return (
    <div className="dashboard cliente-dashboard">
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
          {MENU_PRINCIPAL.map((item) => (
            <Link
              key={item.rota}
              to={item.rota}
              className={`menu-item ${
                item.rota === "/CadastroCliente" ? "active" : ""
              }`}
            >
              <span className="menu-icon">{item.icone}</span>
              {item.titulo}
            </Link>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-profile">
            <div className="profile-avatar">
              {usuario?.nome ? usuario.nome[0].toUpperCase() : "T"}
            </div>
            <div>
              <strong>{usuario?.nome || "TecService"}</strong>
              <span>{usuario?.perfil || "Área administrativa"}</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="dashboard-main cliente-main">
        <header className="topbar">
          <div>
            <span className="breadcrumb">Painel / Cadastros / Clientes</span>
            <h1>Cadastro e Consulta de Clientes</h1>
          </div>

          <div className="topbar-right">
            <span className="status-dot"></span>
            <span>Sistema online</span>
            <div className="topbar-avatar">
              {usuario?.nome ? usuario.nome[0].toUpperCase() : "T"}
            </div>
          </div>
        </header>

        <section className="cliente-banner">
          <div>
            <span className="cliente-banner-tag">PAINEL ADMINISTRATIVO</span>
            <h2>Clientes</h2>
            <p>
              Cadastre novos clientes e consulte o ID gerado para utilizar em
              vendas, serviços e boletos.
            </p>
          </div>
          <div className="cliente-banner-symbol">T</div>
        </section>

        <form onSubmit={handleSubmit} className="cliente-form">
          <section className="cliente-form-card">
            <div className="cliente-section-heading">
              <div className="cliente-section-icon">♙</div>
              <div>
                <h2>Informações do cliente</h2>
                <p>Dados pessoais e informações de contato</p>
              </div>
            </div>

            <div className="cliente-fields-grid">
              <label>
                Tipo de cliente <span>*</span>
                <select
                  name="tipo"
                  value={form.tipo}
                  onChange={handleChange}
                  style={{
                    minHeight: "46px",
                    padding: "10px 14px",
                    borderRadius: "10px",
                    border: "1px solid #e2dee8",
                    background: "#fdfcfe",
                  }}
                >
                  <option value="PESSOA_FISICA">Pessoa Física (CPF)</option>
                  <option value="PESSOA_JURIDICA">Pessoa Jurídica (CNPJ)</option>
                </select>
              </label>

              <label>
                Nome completo / Razão social <span>*</span>
                <input
                  type="text"
                  name="nome"
                  value={form.nome}
                  onChange={handleChange}
                  placeholder="Digite o nome completo"
                  required
                />
              </label>

              <label>
                {form.tipo === "PESSOA_JURIDICA" ? "CNPJ" : "CPF"} <span>*</span>
                <input
                  type="text"
                  name="cpf"
                  value={form.cpf}
                  onChange={handleChange}
                  placeholder={
                    form.tipo === "PESSOA_JURIDICA"
                      ? "00.000.000/0000-00"
                      : "000.000.000-00"
                  }
                  required
                />
              </label>

              <label>
                Telefone <span>*</span>
                <input
                  type="tel"
                  name="telefone"
                  value={form.telefone}
                  onChange={handleChange}
                  placeholder="(00) 00000-0000"
                  required
                />
              </label>

              <label>
                E-mail <span>*</span>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Digite o e-mail"
                  required
                />
              </label>

              <label>
                Endereço <span>*</span>
                <input
                  type="text"
                  name="endereco"
                  value={form.endereco}
                  onChange={handleChange}
                  placeholder="Rua, número, bairro e cidade"
                  required
                />
              </label>
            </div>
          </section>

          <div className="cliente-actions">
            <button
              type="button"
              className="cliente-btn-clear"
              onClick={limparFormulario}
              disabled={carregando}
            >
              ↻ Limpar campos
            </button>

            <button
              type="submit"
              className="cliente-btn-save"
              disabled={carregando}
            >
              {carregando ? "Cadastrando..." : "▣ Salvar cadastro"}
            </button>
          </div>
        </form>

        {mensagem && (
          <div className="cliente-message sucesso" role="status">
            <strong>✓ {mensagem}</strong>
            {ultimoIdCadastrado && (
              <span style={{ marginLeft: "10px", padding: "3px 10px", background: "#267342", color: "#fff", borderRadius: "999px", fontSize: "12px" }}>
                ID: {ultimoIdCadastrado}
              </span>
            )}
          </div>
        )}

        {erro && (
          <p className="cliente-message erro" role="alert">
            {erro}
          </p>
        )}

        <section className="cliente-form-card" style={{ marginTop: "26px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "14px", marginBottom: "18px" }}>
            <div className="cliente-section-heading" style={{ marginBottom: 0 }}>
              <div className="cliente-section-icon">▤</div>
              <div>
                <h2>Clientes cadastrados ({clientes.length})</h2>
                <p>Consulte o ID, documento e contatos de cada cliente.</p>
              </div>
            </div>

            <input
              type="text"
              placeholder="Buscar por nome, ID ou CPF/CNPJ..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              style={{ minWidth: "260px", minHeight: "42px", padding: "10px 14px", border: "1px solid #e2dee8", borderRadius: "10px", fontSize: "13px" }}
            />
          </div>

          {carregandoLista ? (
            <p style={{ textAlign: "center", color: "#898398", padding: "20px" }}>Carregando clientes...</p>
          ) : clientesFiltrados.length === 0 ? (
            <p style={{ textAlign: "center", color: "#898398", padding: "20px" }}>
              Nenhum cliente encontrado.
            </p>
          ) : (
            <div style={{ width: "100%", overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
                <thead>
                  <tr style={{ background: "#f7f5fa", color: "#454052", textAlign: "left" }}>
                    <th style={{ padding: "12px 14px", borderBottom: "1px solid #eeeaf3" }}>ID</th>
                    <th style={{ padding: "12px 14px", borderBottom: "1px solid #eeeaf3" }}>Nome</th>
                    <th style={{ padding: "12px 14px", borderBottom: "1px solid #eeeaf3" }}>Tipo</th>
                    <th style={{ padding: "12px 14px", borderBottom: "1px solid #eeeaf3" }}>CPF / CNPJ</th>
                    <th style={{ padding: "12px 14px", borderBottom: "1px solid #eeeaf3" }}>Telefone</th>
                    <th style={{ padding: "12px 14px", borderBottom: "1px solid #eeeaf3" }}>E-mail</th>
                    <th style={{ padding: "12px 14px", borderBottom: "1px solid #eeeaf3" }}>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {clientesFiltrados.map((cli) => (
                    <tr key={cli.id_cliente} style={{ borderBottom: "1px solid #f1eef6" }}>
                      <td style={{ padding: "12px 14px" }}>
                        <span style={{ padding: "4px 10px", background: "#eee5f8", color: "#4c1686", borderRadius: "8px", fontWeight: 800 }}>
                          #{cli.id_cliente}
                        </span>
                      </td>
                      <td style={{ padding: "12px 14px" }}><strong>{cli.nome}</strong></td>
                      <td style={{ padding: "12px 14px" }}>{cli.tipo === "PESSOA_JURIDICA" ? "PJ" : "PF"}</td>
                      <td style={{ padding: "12px 14px" }}>{cli.documento}</td>
                      <td style={{ padding: "12px 14px" }}>{cli.telefone}</td>
                      <td style={{ padding: "12px 14px" }}>{cli.email}</td>
                      <td style={{ padding: "12px 14px" }}>
                        <button
                          type="button"
                          onClick={() => handleExcluir(cli.id_cliente, cli.nome)}
                          style={{ padding: "6px 12px", border: "1px solid #f3c6c6", borderRadius: "8px", background: "#fff5f5", color: "#b42318", fontSize: "12px", fontWeight: 600, cursor: "pointer" }}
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

        <footer className="dashboard-footer">
          TecService © 2026 — Sistema de Gestão Empresarial
        </footer>
      </main>
    </div>
  );
}

export default CadastroCliente;
