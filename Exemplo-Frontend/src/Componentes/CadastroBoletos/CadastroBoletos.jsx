
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import "../home/home.css";
import "./CadastroBoletos.css";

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

// Ler a resposta do servidor com segurança
async function lerResposta(resposta) {
  const texto = await resposta.text();

  try {
    return texto ? JSON.parse(texto) : {};
  } catch {
    throw new Error(
      "O servidor retornou uma resposta inválida. Verifique a rota da API e o backend."
    );
  }
}

export default function CadastroBoletos() {
  const [clientes, setClientes] = useState([]);

  const [formulario, setFormulario] = useState({
    valor: "",
    vencimento: "",
    status: "Pendente",
    id_cliente: "",
  });

  const [carregando, setCarregando] = useState(false);
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState(false);

  // Buscar clientes cadastrados
  useEffect(() => {
    async function buscarClientes() {
      try {
        const resposta = await fetch("/api/clientes");
        const dados = await lerResposta(resposta);

        if (!resposta.ok) {
          throw new Error(
            dados.erro ||
            dados.error ||
            dados.message ||
            "Não foi possível carregar os clientes."
          );
        }

        if (!Array.isArray(dados)) {
          throw new Error(
            "A API de clientes não retornou uma lista válida."
          );
        }

        setClientes(dados);
      } catch (error) {
        setErro(true);
        setMensagem(error.message);
      }
    }

    buscarClientes();
  }, []);

  // Atualizar os campos
  function handleChange(event) {
    const { name, value } = event.target;

    setFormulario((anterior) => ({
      ...anterior,
      [name]: value,
    }));

    setMensagem("");
    setErro(false);
  }

  // Limpar formulário
  function limparFormulario() {
    setFormulario({
      valor: "",
      vencimento: "",
      status: "Pendente",
      id_cliente: "",
    });

    setMensagem("");
    setErro(false);
  }

  // Cadastrar boleto
  async function handleSubmit(event) {
    event.preventDefault();

    setMensagem("");
    setErro(false);

    if (!formulario.id_cliente) {
      setErro(true);
      setMensagem("Selecione um cliente.");
      return;
    }

    if (
      !Number.isFinite(Number(formulario.valor)) ||
      Number(formulario.valor) <= 0
    ) {
      setErro(true);
      setMensagem("Informe um valor válido maior que zero.");
      return;
    }

    if (!formulario.vencimento) {
      setErro(true);
      setMensagem("Informe a data de vencimento.");
      return;
    }

    setCarregando(true);

    try {
      const resposta = await fetch("/api/boletos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          valor: Number(formulario.valor),
          vencimento: formulario.vencimento,
          status: formulario.status,
          id_cliente: Number(formulario.id_cliente),
        }),
      });

      const dados = await lerResposta(resposta);

      if (!resposta.ok) {
        throw new Error(
          dados.erro ||
          dados.error ||
          dados.message ||
          "Erro ao cadastrar boleto."
        );
      }

      setMensagem("Boleto cadastrado com sucesso!");

      setFormulario({
        valor: "",
        vencimento: "",
        status: "Pendente",
        id_cliente: "",
      });
    } catch (error) {
      setErro(true);
      setMensagem(
        error.message || "Erro ao conectar com o servidor."
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="dashboard boletos-dashboard">

      {/* MENU LATERAL */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-symbol">T</div>
          <span>TecService</span>
        </div>

        <span className="menu-label">MENU PRINCIPAL</span>

        <nav className="sidebar-menu">
          {menu.map((item) => (
            <Link
              key={item.rota}
              to={item.rota}
              className={`menu-item ${
                item.rota === "/CadastroBoletos" ? "active" : ""
              }`}
            >
              <span className="menu-icon">{item.icone}</span>
              <span>{item.titulo}</span>
            </Link>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-profile">
            <div className="profile-avatar">A</div>

            <div>
              <strong>Administrador</strong>
              <span>Gestor do sistema</span>
            </div>
          </div>
        </div>
      </aside>

      {/* CONTEÚDO PRINCIPAL */}
      <main className="dashboard-main boletos-main">

        {/* CABEÇALHO SUPERIOR */}
        <header className="topbar">
          <div className="breadcrumb">
            <span>Painel</span>
            <span className="breadcrumb-separator">/</span>
            <strong>Boletos</strong>
          </div>

          <div className="topbar-right">
            <span className="status-dot"></span>
            <span>Sistema online</span>
            <div className="topbar-avatar">A</div>
          </div>
        </header>

        <div className="boletos-content">

          {/* BANNER ROXO */}
          <section className="boletos-banner">
            <div>
              <span className="boletos-banner-tag">
                CONTROLE FINANCEIRO
              </span>

              <h1>Cadastro de Boletos</h1>

              <p>
                Registre boletos, gerencie vencimentos e acompanhe
                as informações financeiras dos clientes.
              </p>
            </div>
          </section>

          {/* CARTÃO DO FORMULÁRIO */}
          <section className="boleto-card">

            <div className="boleto-card-heading">
              <div className="boleto-heading-icon">+</div>

              <div>
                <h2>Dados do boleto</h2>
                <p>
                  Preencha as informações para cadastrar um novo boleto.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="boleto-campos">

                {/* VALOR */}
                <div className="boleto-campo">
                  <label htmlFor="valor">
                    Valor do boleto (R$)
                  </label>

                  <input
                    id="valor"
                    name="valor"
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="Ex.: 150.00"
                    value={formulario.valor}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* VENCIMENTO */}
                <div className="boleto-campo">
                  <label htmlFor="vencimento">
                    Data de vencimento
                  </label>

                  <input
                    id="vencimento"
                    name="vencimento"
                    type="date"
                    value={formulario.vencimento}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* STATUS */}
                <div className="boleto-campo">
                  <label htmlFor="status">
                    Status do boleto
                  </label>

                  <select
                    id="status"
                    name="status"
                    value={formulario.status}
                    onChange={handleChange}
                    required
                  >
                    <option value="Pendente">Pendente</option>
                    <option value="Pago">Pago</option>
                    <option value="Vencido">Vencido</option>
                    <option value="Cancelado">Cancelado</option>
                  </select>
                </div>

                {/* CLIENTE */}
                <div className="boleto-campo">
                  <label htmlFor="id_cliente">
                    Cliente
                  </label>

                  <select
                    id="id_cliente"
                    name="id_cliente"
                    value={formulario.id_cliente}
                    onChange={handleChange}
                    required
                  >
                    <option value="">
                      Selecione um cliente
                    </option>

                    {clientes.map((cliente) => (
                      <option
                        key={cliente.id_cliente}
                        value={cliente.id_cliente}
                      >
                        {cliente.nomeCliente
                          ? `${cliente.nomeCliente} - ID ${cliente.id_cliente}`
                          : `Cliente ${cliente.id_cliente}`}
                      </option>
                    ))}
                  </select>
                </div>

              </div>

              {/* MENSAGENS */}
              {mensagem && (
                <p
                  className={`boleto-mensagem ${
                    erro ? "mensagem-erro" : "mensagem-sucesso"
                  }`}
                  role={erro ? "alert" : "status"}
                >
                  {mensagem}
                </p>
              )}

              {/* BOTÕES */}
              <div className="boleto-acoes">

                <button
                  className="boleto-botao-limpar"
                  type="button"
                  onClick={limparFormulario}
                  disabled={carregando}
                >
                  Limpar
                </button>

                <button
                  className="boleto-botao"
                  type="submit"
                  disabled={carregando}
                >
                  {carregando ? "Cadastrando..." : "Cadastrar Boleto"}
                </button>

              </div>

            </form>
          </section>

          {/* RODAPÉ */}
          <footer className="boletos-footer">
            TecService © 2026 - Sistema de Gestão
          </footer>

        </div>
      </main>
    </div>
  );
}
