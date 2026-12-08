
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./login.css";

// MARCA ILUSTRATIVA DO NOTEBOOK
// MARCA NO NOTEBOOK
function BrandMark() {
  return (
    <div className="brand">
      <div className="brand-name">TecService</div>
      <div className="brand-caption">SISTEMAS &amp; SOLUÇÕES</div>
    </div>
  );
}
// ÍCONE DE E-MAIL
function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

// ÍCONE DE SENHA
function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="10" width="16" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
    </svg>
  );
}

// ÍCONE MOSTRAR/OCULTAR SENHA
function EyeIcon({ hidden }) {
  return hidden ? (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 3 21 21M10.6 10.6a2 2 0 0 0 2.8 2.8" />
      <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5.5 0 9 7 9 7a15 15 0 0 1-3.1 3.8M6.2 6.2C4.1 7.5 3 12 3 12s3.5 7 9 7a9.7 9.7 0 0 0 3-.5" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 12s3.5-7 9-7 9 7 9 7-3.5 7-9 7-9-7-9-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

// ILUSTRAÇÃO DO PAINEL ESQUERDO
function ManagementIllustration() {
  return (
    <div className="management-art" aria-hidden="true">
      <div className="art-orbit orbit-one" />
      <div className="art-orbit orbit-two" />

      <div className="check-card">
        <span className="clip" />
        <i>✓</i>
        <i>✓</i>
        <i>✓</i>
        <b />
        <b />
        <b />
      </div>

      <div className="chart">
        <span />
        <span />
        <span />
        <span />
        <div className="chart-arrow">↗</div>
      </div>

      <div className="calendar-card">
        <div className="calendar-top" />
        <div className="calendar-grid">
          {Array.from({ length: 9 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
      </div>

      <div className="plant">
        <span />
        <span />
        <span />
        <div />
      </div>

      <div className="laptop">
        <div className="laptop-screen">
          <BrandMark />
        </div>
        <div className="laptop-base" />
      </div>

      <div className="art-floor" />
    </div>
  );
}

// TELA DE LOGIN
export function Login() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  const [primeiroAcesso, setPrimeiroAcesso] = useState(false);

  const navigate = useNavigate();

  // Só mostra o "primeiro acesso" enquanto não existe nenhum usuário no sistema
  useEffect(() => {
    fetch("http://localhost:3000/setup-status")
      .then((r) => r.json())
      .then((d) => setPrimeiroAcesso(Boolean(d.precisaConfigurar)))
      .catch(() => setPrimeiroAcesso(false));
  }, []);

  // AUTENTICAÇÃO
  
  const handleLogin = async (e) => {
    e.preventDefault();

    setErro("");
    setCarregando(true);

    try {
      const response = await fetch("http://localhost:3000/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, senha }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Não foi possível realizar o login."
        );
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("usuario", JSON.stringify(data.usuario));

      navigate("/Home");
    } catch (err) {
      setErro(err.message || "Erro ao conectar com o servidor.");
    } finally {
      setCarregando(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-shell">

        {/* PAINEL ESQUERDO */}
        <aside className="login-presentation">
          <div className="presentation-copy">
            <h1>
              Tecnologia que<br />
              Protege, segurança que<br />
              conecta
            </h1>

            <p>
            Soluções inteligentes que fortalecem a proteção
              <br className="desktop-break" />
              e levam mais confiança a cada operação.
            </p>

            <div className="small-rule">
              <span />
            </div>
          </div>

          <ManagementIllustration />
        </aside>

        {/* PAINEL DIREITO */}
        <section className="login-panel">

          {/* LOGO OFICIAL */}
          <img
            src="/logo-tecservice.jpeg-removebg-preview.png"
            alt="TecService - Sistemas e Soluções"
            className="login-logo"
          />

          <header className="login-heading">
            <h2>Bem-vindo de volta!</h2>
            <p>Faça login na sua conta para continuar</p>
          </header>

          {/* FORMULÁRIO */}
          <form className="login-form" onSubmit={handleLogin}>
            {erro && (
              <div className="erro-message" role="alert">
                {erro}
              </div>
            )}

            {/* E-MAIL */}
            <label className="login-input">
              <MailIcon />

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="E-mail"
                aria-label="E-mail"
                autoComplete="email"
                required
              />
            </label>

            {/* SENHA */}
            <label className="login-input">
              <LockIcon />

              <input
                type={mostrarSenha ? "text" : "password"}
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="Senha"
                aria-label="Senha"
                autoComplete="current-password"
                required
              />

              <button
                className="toggle-password"
                type="button"
                onClick={() => setMostrarSenha((atual) => !atual)}
                aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
              >
                <EyeIcon hidden={!mostrarSenha} />
              </button>
            </label>

            {/* RECUPERAÇÃO DE SENHA */}
            <div className="forgot-row">
              <button
                type="button"
                className="forgot-link"
                onClick={() =>
                  setErro(
                    "Para redefinir sua senha, entre em contato com o administrador do sistema."
                  )
                }
              >
                Esqueceu sua senha?
              </button>
            </div>

            {/* ENTRAR */}
            <button
              className="btn-login"
              type="submit"
              disabled={carregando}
            >
              {carregando ? (
                "Entrando..."
              ) : (
                <>
                  Entrar <span aria-hidden="true">→</span>
                </>
              )}
            </button>
          </form>

                    {/* PRIMEIRO ACESSO (só aparece se o sistema ainda não tem usuários) */}
          {primeiroAcesso && (
            <p className="register-link">
              Primeiro acesso?

              <button
                type="button"
                onClick={() => navigate("/PrimeiroAcesso")}
              >
                Cadastre-se aqui
              </button>
            </p>
          )}
          <p className="register-link">
            Primeiro acesso?

            <button
              type="button"
              onClick={() => navigate("/CadastroCliente")}
            >
              Cadastre-se aqui
            </button>
          </p>
        </section>
      </section>
    </main>
  );
}
