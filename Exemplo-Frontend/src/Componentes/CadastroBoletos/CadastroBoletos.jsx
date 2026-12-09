import { API_URL, authHeaders, getUsuario } from "../../api";
import { MENU_PRINCIPAL } from "../../menu";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import "../home/home.css";
import "./CadastroBoletos.css";

export default function CadastroBoletos() {
  const usuario = getUsuario();
  const [clientes, setClientes] = useState([]);
  const [vendasCliente, setVendasCliente] = useState([]);
  const [servicosCliente, setServicosCliente] = useState([]);
  const [pagamentosBoleto, setPagamentosBoleto] = useState([]);
  const [boletos, setBoletos] = useState([]);

  const [formulario, setFormulario] = useState({
    id_cliente: "",
    origem: "AVULSO",
    id_venda: "",
    id_servico: "",
    id_pagamento: "",
    valor: "",
    vencimento: "",
    linha_digitavel: "",
    codigo_barras: "",
  });

  const [carregando, setCarregando] = useState(false);
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState(false);

  async function carregarDados() {
    try {
      const [resCli, resVen, resSer, resPag, resBol] = await Promise.all([
        fetch(`${API_URL}/clientes`, { headers: authHeaders() }),
        fetch(`${API_URL}/vendas`, { headers: authHeaders() }),
        fetch(`${API_URL}/servicos`, { headers: authHeaders() }),
        fetch(`${API_URL}/pagamentos?forma=BOLETO`, { headers: authHeaders() }),
        fetch(`${API_URL}/boletos`, { headers: authHeaders() }),
      ]);

      const [dadosCli, dadosVen, dadosSer, dadosPag, dadosBol] = await Promise.all([
        resCli.json(),
        resVen.json(),
        resSer.json(),
        resPag.json(),
        resBol.json(),
      ]);

      if (resCli.ok && Array.isArray(dadosCli)) setClientes(dadosCli);
      if (resVen.ok && Array.isArray(dadosVen)) setVendasCliente(dadosVen);
      if (resSer.ok && Array.isArray(dadosSer)) setServicosCliente(dadosSer);
      if (resPag.ok && Array.isArray(dadosPag)) {
        setPagamentosBoleto(dadosPag.filter((p) => !p.boleto));
      }
      if (resBol.ok && Array.isArray(dadosBol)) {
        setBoletos(dadosBol);
      }
    } catch (error) {
      setErro(true);
      setMensagem(error.message || "Erro ao carregar dados de boletos.");
    }
  }

  useEffect(() => {
    carregarDados();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormulario((anterior) => {
      const next = { ...anterior, [name]: value };
      if (name === "id_cliente") {
        next.id_venda = "";
        next.id_servico = "";
        next.id_pagamento = "";
      }
      if (name === "id_venda" && value) {
        const v = vendasCliente.find((item) => String(item.id_venda) === String(value));
        if (v) next.valor = Number(v.valor_total);
      }
      if (name === "id_servico" && value) {
        const s = servicosCliente.find((item) => String(item.id_servico) === String(value));
        if (s) next.valor = Number(s.valor);
      }
      if (name === "id_pagamento" && value) {
        const p = pagamentosBoleto.find((item) => String(item.id_pagamento) === String(value));
        if (p) {
          next.valor = Number(p.valor);
          const cliId = p.venda?.id_cliente || p.servico?.id_cliente;
          if (cliId) next.id_cliente = String(cliId);
        }
      }
      return next;
    });
    setMensagem("");
    setErro(false);
  }

  function limparFormulario() {
    setFormulario({
      id_cliente: "",
      origem: "AVULSO",
      id_venda: "",
      id_servico: "",
      id_pagamento: "",
      valor: "",
      vencimento: "",
      linha_digitavel: "",
      codigo_barras: "",
    });
    setMensagem("");
    setErro(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMensagem("");
    setErro(false);

    if (!formulario.id_cliente) {
      setErro(true);
      setMensagem("Selecione um cliente.");
      return;
    }

    if (!formulario.vencimento) {
      setErro(true);
      setMensagem("Informe a data de vencimento.");
      return;
    }

    setCarregando(true);

    try {
      let pagamentoIdFinal = formulario.id_pagamento ? Number(formulario.id_pagamento) : null;

      // Se ainda não existe um pagamento BOLETO selecionado, cria o pagamento BOLETO vinculado à venda/serviço (ou cria uma venda/serviço se necessário)
      if (!pagamentoIdFinal) {
        if (!formulario.valor || Number(formulario.valor) <= 0) {
          throw new Error("Informe um valor válido maior que zero para o boleto.");
        }

        let vendaIdParaPagamento = formulario.id_venda ? Number(formulario.id_venda) : undefined;
        let servicoIdParaPagamento = formulario.id_servico ? Number(formulario.id_servico) : undefined;

        // Se o cliente não vinculou venda nem serviço específico, cria um registro de serviço de cobrança/fatura para vincular o pagamento conforme regra do banco
        if (!vendaIdParaPagamento && !servicoIdParaPagamento) {
          const respServico = await fetch(`${API_URL}/servicos`, {
            method: "POST",
            headers: authHeaders(),
            body: JSON.stringify({
              tipo_servico: "Cobrança / Faturamento",
              descricao: "Cobrança avulsa gerada para emissão de boleto",
              data_agendamento: new Date().toISOString(),
              status: "CONCLUIDO",
              valor: Number(formulario.valor),
              id_cliente: Number(formulario.id_cliente),
            }),
          });
          const servicoCriado = await respServico.json();
          if (!respServico.ok) {
            throw new Error(servicoCriado.error || "Erro ao preparar cobrança do cliente.");
          }
          servicoIdParaPagamento = servicoCriado.id_servico;
        }

        const respPag = await fetch(`${API_URL}/pagamentos`, {
          method: "POST",
          headers: authHeaders(),
          body: JSON.stringify({
            forma: "BOLETO",
            valor: Number(formulario.valor),
            status: "PENDENTE",
            ...(vendaIdParaPagamento ? { id_venda: vendaIdParaPagamento } : {}),
            ...(servicoIdParaPagamento ? { id_servico: servicoIdParaPagamento } : {}),
          }),
        });

        const pagCriado = await respPag.json();
        if (!respPag.ok) {
          throw new Error(pagCriado.error || "Erro ao registrar pagamento do boleto.");
        }
        pagamentoIdFinal = pagCriado.id_pagamento;
      }

      const resposta = await fetch(`${API_URL}/boletos`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          id_cliente: Number(formulario.id_cliente),
          id_pagamento: pagamentoIdFinal,
          vencimento: formulario.vencimento,
          linha_digitavel: formulario.linha_digitavel || undefined,
          codigo_barras: formulario.codigo_barras || undefined,
        }),
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(dados.error || dados.erro || "Erro ao cadastrar boleto.");
      }

      setMensagem(`Boleto #${dados.id_boleto} emitido com sucesso!`);
      limparFormulario();
      await carregarDados();
    } catch (error) {
      setErro(true);
      setMensagem(error.message || "Erro ao conectar com o servidor.");
    } finally {
      setCarregando(false);
    }
  }

  const vendasDoClienteSelecionado = vendasCliente.filter(
    (v) => String(v.id_cliente) === String(formulario.id_cliente)
  );
  const servicosDoClienteSelecionado = servicosCliente.filter(
    (s) => String(s.id_cliente) === String(formulario.id_cliente)
  );

  return (
    <div className="dashboard boletos-dashboard">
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
              className={`menu-item ${item.rota === "/CadastroBoletos" ? "active" : ""}`}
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

      <main className="dashboard-main boletos-main">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Painel</span>
            <span className="breadcrumb-separator">/</span>
            <strong>Boletos</strong>
          </div>

          <div className="topbar-right">
            <span className="status-dot"></span>
            <span>Sistema online</span>
            <div className="topbar-avatar">{usuario?.nome?.[0] || "A"}</div>
          </div>
        </header>

        <div className="boletos-content">
          <section className="boletos-banner">
            <div>
              <span className="boletos-banner-tag">CONTROLE FINANCEIRO</span>
              <h1>Emissão e Consulta de Boletos</h1>
              <p>
                Selecione o cliente, defina o valor e o vencimento para emitir um boleto bancário.
              </p>
            </div>
          </section>

          <section className="boleto-card">
            <div className="boleto-card-heading">
              <div className="boleto-heading-icon">+</div>
              <div>
                <h2>Novo boleto</h2>
                <p>Selecione o cliente e preencha os dados de cobrança.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="boleto-campos">
                <div className="boleto-campo">
                  <label htmlFor="id_cliente">Cliente *</label>
                  <select
                    id="id_cliente"
                    name="id_cliente"
                    value={formulario.id_cliente}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Selecione um cliente</option>
                    {clientes.map((cli) => (
                      <option key={cli.id_cliente} value={cli.id_cliente}>
                        ID #{cli.id_cliente} — {cli.nome} ({cli.documento})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="boleto-campo">
                  <label htmlFor="origem">Vincular a (opcional)</label>
                  <select
                    id="origem"
                    name="origem"
                    value={formulario.origem}
                    onChange={handleChange}
                  >
                    <option value="AVULSO">Cobrança direta / Avulsa</option>
                    <option value="VENDA">Venda do cliente</option>
                    <option value="SERVICO">Serviço do cliente</option>
                    {pagamentosBoleto.length > 0 && (
                      <option value="PAGAMENTO">Pagamento BOLETO já registrado</option>
                    )}
                  </select>
                </div>

                {formulario.origem === "VENDA" && (
                  <div className="boleto-campo">
                    <label htmlFor="id_venda">Venda do cliente</label>
                    <select
                      id="id_venda"
                      name="id_venda"
                      value={formulario.id_venda}
                      onChange={handleChange}
                    >
                      <option value="">Selecione a venda</option>
                      {vendasDoClienteSelecionado.map((v) => (
                        <option key={v.id_venda} value={v.id_venda}>
                          Venda #{v.id_venda} — R$ {Number(v.valor_total).toFixed(2)}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {formulario.origem === "SERVICO" && (
                  <div className="boleto-campo">
                    <label htmlFor="id_servico">Serviço do cliente</label>
                    <select
                      id="id_servico"
                      name="id_servico"
                      value={formulario.id_servico}
                      onChange={handleChange}
                    >
                      <option value="">Selecione o serviço</option>
                      {servicosDoClienteSelecionado.map((s) => (
                        <option key={s.id_servico} value={s.id_servico}>
                          OS #{s.id_servico} — {s.tipo_servico} (R$ {Number(s.valor).toFixed(2)})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {formulario.origem === "PAGAMENTO" && (
                  <div className="boleto-campo">
                    <label htmlFor="id_pagamento">Pagamento pendente</label>
                    <select
                      id="id_pagamento"
                      name="id_pagamento"
                      value={formulario.id_pagamento}
                      onChange={handleChange}
                    >
                      <option value="">Selecione o pagamento</option>
                      {pagamentosBoleto.map((p) => (
                        <option key={p.id_pagamento} value={p.id_pagamento}>
                          Pag. #{p.id_pagamento} — R$ {Number(p.valor).toFixed(2)}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="boleto-campo">
                  <label htmlFor="valor">Valor do boleto (R$) *</label>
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

                <div className="boleto-campo">
                  <label htmlFor="vencimento">Data de vencimento *</label>
                  <input
                    id="vencimento"
                    name="vencimento"
                    type="date"
                    value={formulario.vencimento}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="boleto-campo">
                  <label htmlFor="linha_digitavel">Linha digitável (opcional)</label>
                  <input
                    id="linha_digitavel"
                    name="linha_digitavel"
                    type="text"
                    placeholder="Ex.: 23793.38128 60000.000003..."
                    value={formulario.linha_digitavel}
                    onChange={handleChange}
                  />
                </div>

                <div className="boleto-campo">
                  <label htmlFor="codigo_barras">Código de barras (opcional)</label>
                  <input
                    id="codigo_barras"
                    name="codigo_barras"
                    type="text"
                    placeholder="Ex.: 2379000000000015000..."
                    value={formulario.codigo_barras}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {mensagem && (
                <p
                  className={`boleto-mensagem ${erro ? "mensagem-erro" : "mensagem-sucesso"}`}
                  role={erro ? "alert" : "status"}
                >
                  {mensagem}
                </p>
              )}

              <div className="boleto-acoes">
                <button
                  className="boleto-botao-limpar"
                  type="button"
                  onClick={limparFormulario}
                  disabled={carregando}
                >
                  Limpar
                </button>
                <button className="boleto-botao" type="submit" disabled={carregando}>
                  {carregando ? "Emitindo..." : "Emitir Boleto"}
                </button>
              </div>
            </form>
          </section>

          <section className="boleto-card" style={{ marginTop: "24px" }}>
            <div className="boleto-card-heading">
              <div className="boleto-heading-icon">▧</div>
              <div>
                <h2>Boletos emitidos ({boletos.length})</h2>
                <p>Acompanhe os vencimentos e status de pagamento.</p>
              </div>
            </div>

            {boletos.length === 0 ? (
              <p style={{ color: "#898398", textAlign: "center", padding: "20px" }}>
                Nenhum boleto emitido ainda.
              </p>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table className="produto-tabela">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Cliente</th>
                      <th>Valor</th>
                      <th>Vencimento</th>
                      <th>Status</th>
                      <th>Linha Digitável</th>
                    </tr>
                  </thead>
                  <tbody>
                    {boletos.map((b) => (
                      <tr key={b.id_boleto}>
                        <td><strong>#{b.id_boleto}</strong></td>
                        <td>
                          <strong>ID #{b.id_cliente}</strong> —{" "}
                          {b.cliente?.nome || `Cliente #${b.id_cliente}`}
                        </td>
                        <td>
                          <strong>
                            {Number(b.pagamento?.valor || 0).toLocaleString("pt-BR", {
                              style: "currency",
                              currency: "BRL",
                            })}
                          </strong>
                        </td>
                        <td>{new Date(b.vencimento).toLocaleDateString("pt-BR", { timeZone: "UTC" })}</td>
                        <td>
                          <span className={`badge-estoque ${b.pagamento?.status === "CONFIRMADO" ? "ok" : "baixo"}`}>
                            {b.pagamento?.status || "PENDENTE"}
                          </span>
                        </td>
                        <td>{b.linha_digitavel || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <footer className="boletos-footer">
            TecService © 2026 - Sistema de Gestão
          </footer>
        </div>
      </main>
    </div>
  );
}
