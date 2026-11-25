import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./login.css";

function BrandMark() {
  return (
    <div className="brand">
      <svg className="brand-symbol" viewBox="0 0 80 82" aria-hidden="true">
        <path d="M40 4 45 12 55 10 52 20 62 26 53 32 58 43 46 42 40 52 34 42 22 43 27 32 18 26 28 20 25 10 35 12Z" fill="currentColor"/>
        <path d="M33 26c-7 0-10 7-7 13l7 8-5 10h24l-6-10 7-8c3-6 0-13-7-13-3 0-5 2-7 5-2-3-4-5-6-5Z" fill="currentColor"/>
        <path d="M22 59h36v6H22zM16 68h48v5H16z" fill="currentColor"/>
      </svg>
      <div className="brand-name">TecService</div>
      <div className="brand-caption">SISTEMAS &amp; SOLUÇÕES</div>
    </div>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2"/>
      <path d="m4 7 8 6 8-6"/>
    </svg>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="10" width="16" height="11" rx="2"/>
      <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>
    </svg>
  );
}

function EyeIcon({ hidden }) {
  return hidden ? (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 3 21 21M10.6 10.6a2 2 0 0 0 2.8 2.8"/>
      <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5.5 0 9 7 9 7a15 15 0 0 1-3.1 3.8M6.2 6.2C4.1 7.5 3 12 3 12s3.5 7 9 7a9.7 9.7 0 0 0 3-.5"/>
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 12s3.5-7 9-7 9 7 9 7-3.5 7-9 7-9-7-9-7Z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  );
}

function ManagementIllustration() {
  return (
    <div className="management-art" aria-hidden="true">
      <div className="art-orbit orbit-one" />
      <div className="art-orbit orbit-two" />

      <div className="check-card">
        <span className="clip" />
        <i>✓</i><i>✓</i><i>✓</i>
        <b /><b /><b />
      </div>

      <div className="chart">
        <span /><span /><span /><span />
        <div className="chart-arrow">↗</div>
      </div>

      <div className="calendar-card">
        <div className="calendar-top" />
        <div className="calendar-grid">
          {Array.from({ length: 9 }, (_, i) => <i key={i} />)}
        </div>
      </div>

      <div className="plant">
        <span /><span /><span /><div />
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

export function Login() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  const navigate = useNavigate();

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
      localStorage.setItem(
        "usuario",
        JSON.stringify(data.usuario)
      );

      navigate("/Home");

    } catch (err) {
      setErro(
        err.message || "Erro ao conectar com o servidor."
      );
    } finally {
      setCarregando(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-shell">

        <aside className="login-presentation">
          <div className="presentation-copy">
            <h1>
              Simplifique a<br />
              gestão da sua empresa<br />
              com o TecService
            </h1>

            <p>
              Controle, organize e acompanhe tudo
              <br className="desktop-break" />
              em um só lugar.
            </p>

            <div className="small-rule">
              <span />
            </div>
          </div>

          <ManagementIllustration />
        </aside>

        <section className="login-panel">

          <BrandMark />

          <header className="login-heading">
            <h2>Bem-vindo de volta!</h2>
            <p>Faça login na sua conta para continuar</p>
          </header>

          <form className="login-form" onSubmit={handleLogin}>

            {erro && (
              <div className="erro-message" role="alert">
                {erro}
              </div>
            )}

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
                onClick={() =>
                  setMostrarSenha((atual) => !atual)
                }
                aria-label={
                  mostrarSenha
                    ? "Ocultar senha"
                    : "Mostrar senha"
                }
              >
                <EyeIcon hidden={!mostrarSenha} />
              </button>
            </label>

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

          <div className="divider-or">
            <span />ou<span />
          </div>

          <div className="social-login">

            <button
              type="button"
              className="social-button"
              onClick={() =>
                setErro(
                  "O acesso com Facebook ainda não está configurado."
                )
              }
            >
              <span className="facebook-icon">f</span>
              Entrar com Facebook
            </button>

            <button
              type="button"
              className="social-button"
              onClick={() =>
                setErro(
                  "O acesso com Google ainda não está configurado."
                )
              }
            >
              <span className="google-icon">G</span>
              Entrar com Google
            </button>

          </div>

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