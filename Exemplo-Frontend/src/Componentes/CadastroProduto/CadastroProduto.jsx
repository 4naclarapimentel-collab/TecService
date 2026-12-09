import { API_URL, authHeaders, getUsuario } from "../../api";
import { MENU_PRINCIPAL } from "../../menu";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import "../home/home.css";
import "./CadastroProduto.css";

function CadastroProduto() {
  const usuario = getUsuario();
  const [form, setForm] = useState({
    nome: "",
    descricao: "",
    categoria: "",
    preco_venda: "",
    quantidade_estoque: "",
    estoque_minimo: "5",
  });

  const [produtos, setProdutos] = useState([]);
  const [busca, setBusca] = useState("");
  const [carregandoLista, setCarregandoLista] = useState(true);
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function carregarProdutos() {
    setCarregandoLista(true);
    try {
      const response = await fetch(`${API_URL}/produtos`, {
        headers: authHeaders(),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Erro ao carregar produtos.");
      }
      setProdutos(Array.isArray(data) ? data : []);
    } catch (error) {
      setErro(error.message || "Não foi possível carregar os produtos.");
    } finally {
      setCarregandoLista(false);
    }
  }

  useEffect(() => {
    carregarProdutos();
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
      const response = await fetch(`${API_URL}/produtos`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          nome: form.nome,
          descricao: form.descricao,
          categoria: form.categoria || undefined,
          preco_venda: Number(form.preco_venda),
          quantidade_estoque: Number(form.quantidade_estoque),
          estoque_minimo: Number(form.estoque_minimo || 0),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Erro ao cadastrar produto.");
      }

      setMensagem(`Produto "${data.nome}" cadastrado com sucesso! ID gerado: #${data.id_produto}`);
      setForm({
        nome: "",
        descricao: "",
        categoria: "",
        preco_venda: "",
        quantidade_estoque: "",
        estoque_minimo: "5",
      });
      await carregarProdutos();
    } catch (error) {
      setErro(error.message || "Não foi possível cadastrar o produto.");
    } finally {
      setCarregando(false);
    }
  }

  async function handleExcluir(id_produto, nome) {
    if (!window.confirm(`Deseja realmente excluir o produto "${nome}"?`)) return;
    setMensagem("");
    setErro("");
    try {
      const response = await fetch(`${API_URL}/produtos/${id_produto}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Erro ao excluir produto.");
      }
      setMensagem("Produto excluído com sucesso!");
      await carregarProdutos();
    } catch (error) {
      setErro(error.message || "Não foi possível excluir o produto.");
    }
  }

  const produtosFiltrados = produtos.filter((p) => {
    const termo = busca.toLowerCase();
    return (
      p.nome?.toLowerCase().includes(termo) ||
      p.descricao?.toLowerCase().includes(termo) ||
      p.categoria?.toLowerCase().includes(termo) ||
      String(p.id_produto) === termo
    );
  });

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
              className={`menu-item ${item.rota === "/CadastroProduto" ? "active" : ""}`}
            >
              <span className="menu-icon">{item.icone}</span>
              <span>{item.titulo}</span>
            </Link>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-profile">
            <div className="profile-avatar">
              {usuario?.nome ? usuario.nome[0].toUpperCase() : "A"}
            </div>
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
            <strong>Produtos</strong>
          </div>

          <div className="topbar-right">
            <span className="status-dot"></span>
            <span>Sistema online</span>
            <div className="topbar-avatar">
              {usuario?.nome ? usuario.nome[0].toUpperCase() : "A"}
            </div>
          </div>
        </header>

        <div className="produto-page">
          <section className="produto-banner">
            <span>CONTROLE DE ESTOQUE</span>
            <h1>Cadastro e Consulta de Produtos</h1>
            <p>
              Adicione novos produtos ao sistema e visualize todo o catálogo
              cadastrado com saldo em estoque.
            </p>
          </section>

          <section className="produto-card">
            <div className="produto-card-heading">
              <div className="produto-heading-icon">+</div>
              <div>
                <h2>Novo produto</h2>
                <p>Preencha as informações para cadastrar um novo produto.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="produto-form">
              <div className="produto-campos">
                <label className="produto-campo">
                  <span>Nome do produto</span>
                  <input
                    type="text"
                    name="nome"
                    value={form.nome}
                    onChange={handleChange}
                    placeholder="Ex.: Câmera de segurança Wi-Fi"
                    maxLength={100}
                    required
                  />
                </label>

                <label className="produto-campo">
                  <span>Categoria (opcional)</span>
                  <input
                    type="text"
                    name="categoria"
                    value={form.categoria}
                    onChange={handleChange}
                    placeholder="Ex.: Segurança, Redes, Cabos"
                    maxLength={100}
                  />
                </label>

                <label className="produto-campo campo-descricao">
                  <span>Descrição</span>
                  <textarea
                    name="descricao"
                    value={form.descricao}
                    onChange={handleChange}
                    placeholder="Descreva as características do produto"
                    maxLength={255}
                    rows={3}
                    required
                  />
                  <small>Máximo de 255 caracteres.</small>
                </label>

                <label className="produto-campo">
                  <span>Preço de venda</span>
                  <div className="produto-input-prefixo">
                    <span>R$</span>
                    <input
                      type="number"
                      name="preco_venda"
                      value={form.preco_venda}
                      onChange={handleChange}
                      placeholder="0,00"
                      min="0"
                      step="0.01"
                      required
                    />
                  </div>
                </label>

                <div className="produto-dupla-coluna">
                  <label className="produto-campo">
                    <span>Quantidade inicial</span>
                    <input
                      type="number"
                      name="quantidade_estoque"
                      value={form.quantidade_estoque}
                      onChange={handleChange}
                      placeholder="0"
                      min="0"
                      step="1"
                      required
                    />
                  </label>

                  <label className="produto-campo">
                    <span>Estoque mínimo</span>
                    <input
                      type="number"
                      name="estoque_minimo"
                      value={form.estoque_minimo}
                      onChange={handleChange}
                      placeholder="5"
                      min="0"
                      step="1"
                    />
                  </label>
                </div>
              </div>

              <div className="produto-acoes">
                <button type="submit" disabled={carregando}>
                  {carregando ? "Cadastrando..." : "Cadastrar produto"}
                  {!carregando && <span aria-hidden="true"> →</span>}
                </button>
              </div>
            </form>

            {mensagem && (
              <p className="produto-feedback sucesso" role="status">
                {mensagem}
              </p>
            )}

            {erro && (
              <p className="produto-feedback erro" role="alert">
                {erro}
              </p>
            )}
          </section>

          <section className="produto-card produto-lista-card">
            <div className="produto-lista-topo">
              <div className="produto-card-heading" style={{ borderBottom: 0, marginBottom: 0, paddingBottom: 0 }}>
                <div className="produto-heading-icon">▣</div>
                <div>
                  <h2>Produtos cadastrados ({produtos.length})</h2>
                  <p>Relação completa de itens disponíveis no catálogo.</p>
                </div>
              </div>

              <input
                type="text"
                className="produto-busca"
                placeholder="Buscar por nome, ID ou categoria..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
              />
            </div>

            {carregandoLista ? (
              <p className="produto-vazio">Carregando produtos...</p>
            ) : produtosFiltrados.length === 0 ? (
              <p className="produto-vazio">
                Nenhum produto encontrado. Cadastre o primeiro produto acima!
              </p>
            ) : (
              <div className="produto-tabela-wrapper">
                <table className="produto-tabela">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Produto</th>
                      <th>Categoria</th>
                      <th>Preço de Venda</th>
                      <th>Estoque</th>
                      <th>Status</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {produtosFiltrados.map((prod) => {
                      const baixo = prod.quantidade_estoque <= prod.estoque_minimo;
                      return (
                        <tr key={prod.id_produto}>
                          <td><strong>#{prod.id_produto}</strong></td>
                          <td>
                            <div className="prod-nome-cell">
                              <strong>{prod.nome}</strong>
                              <small>{prod.descricao}</small>
                            </div>
                          </td>
                          <td>{prod.categoria || "—"}</td>
                          <td>
                            <strong>
                              {Number(prod.preco_venda).toLocaleString("pt-BR", {
                                style: "currency",
                                currency: "BRL",
                              })}
                            </strong>
                          </td>
                          <td>
                            <strong>{prod.quantidade_estoque}</strong> un.
                          </td>
                          <td>
                            <span className={`badge-estoque ${baixo ? "baixo" : "ok"}`}>
                              {baixo ? "Estoque baixo" : "Normal"}
                            </span>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn-excluir-tabela"
                              onClick={() => handleExcluir(prod.id_produto, prod.nome)}
                              title="Excluir produto"
                            >
                              Excluir
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <footer className="produto-footer">
            TecService © 2026 - Sistema de Gestão
          </footer>
        </div>
      </main>
    </div>
  );
}

export default CadastroProduto;
