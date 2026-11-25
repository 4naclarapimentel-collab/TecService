import React, { useState } from "react";
import "./CadastroCliente.css";

function CadastroCliente() {
  const [form, setForm] = useState({
    tipo: "",
    nome: "",
    cpf: "",
    telefone: "",
    email: "",
    endereco: "",
    senha: "",
  });

  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setCarregando(true);
    setMensagem("");
    setErro("");

    try {
      const response = await fetch("http://localhost:3000/Cliente", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Erro ao cadastrar cliente.");
      }

      setMensagem("Cliente cadastrado com sucesso!");

      setForm({
        tipo: "",
        nome: "",
        cpf: "",
        telefone: "",
        email: "",
        endereco: "",
        senha: "",
      });
    } catch (error) {
      setErro(error.message || "Não foi possível conectar ao servidor.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="cadastro-page">
      <section className="cadastro-card">

        {/* Painel da identidade visual */}
        <div className="cadastro-logo">
          <img
            src="/logo-tecservice.png"
            alt="TecService - Sistemas e Soluções"
          />
        </div>

        {/* Formulário */}
        <div className="cadastro-content">
          <header className="cadastro-header">
            <h1>Cadastrar cliente</h1>
            <p>
              Preencha os dados para cadastrar um novo cliente
              no sistema.
            </p>
          </header>

          <form onSubmit={handleSubmit} className="cadastro-form">

            <label>
              Tipo
              <input
                type="text"
                name="tipo"
                value={form.tipo}
                onChange={handleChange}
                placeholder="Digite o tipo"
                required
              />
            </label>

            <label>
              Nome
              <input
                type="text"
                name="nome"
                value={form.nome}
                onChange={handleChange}
                placeholder="Digite o nome"
                required
              />
            </label>

            <label>
              CPF
              <input
                type="text"
                name="cpf"
                value={form.cpf}
                onChange={handleChange}
                placeholder="Digite o CPF"
                required
              />
            </label>

            <label>
              Telefone
              <input
                type="tel"
                name="telefone"
                value={form.telefone}
                onChange={handleChange}
                placeholder="Digite o telefone"
                required
              />
            </label>

            <label>
              E-mail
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
              Endereço
              <input
                type="text"
                name="endereco"
                value={form.endereco}
                onChange={handleChange}
                placeholder="Digite o endereço"
                required
              />
            </label>

            <label>
              Senha
              <input
                type="password"
                name="senha"
                value={form.senha}
                onChange={handleChange}
                placeholder="Digite a senha"
                required
              />
            </label>

            <button type="submit" disabled={carregando}>
              {carregando ? "Cadastrando..." : "Cadastrar"}
            </button>
          </form>

          {mensagem && (
            <p className="sucesso" role="status">
              {mensagem}
            </p>
          )}

          {erro && (
            <p className="erro" role="alert">
              {erro}
            </p>
          )}
        </div>
      </section>
    </main>
  );
}

export default CadastroCliente;