import { API_URL } from "../../api";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./login.css";

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="10" width="16" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
    </svg>
  );
}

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
      const response = await fetch(`${API_URL}/login`, {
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

        {/* PAINEL INSTITUCIONAL */}
        <aside className="login-presentation">
          <div className="presentation-top">
            <span className="presentation-label">
              TECNOLOGIA & GESTÃO
            </span>
            <span className="presentation-line" />
          </div>

          <div className="presentation-content">
            <span className="presentation-small-title">
              TECNOLOGIA QUE TRANSFORMA
            </span>

            <h1>
              Mais controle.
              <br />
              Mais confiança.
              <br />
              <span>Melhor gestão.</span>
            </h1>

            <p>
              Uma gestão inteligente para conectar
              processos, organizar informações e
              facilitar o dia a dia da sua empresa.
            </p>
          </div>

          <div className="presentation-bottom">
            <span className="gold-dot" />
            <span>TECNOLOGIA • CONTROLE • CONFIANÇA</span>
          </div>

          <div className="presentation-decoration" />
        </aside>

        {/* ÁREA DE ACESSO */}
        <section className="login-panel">
          <div className="login-content">

            <div className="login-brand">
              <img
                src="/logo-tecservice.jpeg-removebg-preview.png"
                alt="Logo oficial TecService"
                className="login-logo"
              />
            </div>

            <header className="login-heading">
              <span className="heading-overline">
                ÁREA ADMINISTRATIVA
              </span>

              <h2>Bem-vindo de volta!</h2>

              <p>
                Acesse sua conta para continuar.
              </p>
            </header>

            <form className="login-form" onSubmit={handleLogin}>
              {erro && (
                <div className="erro-message" role="alert">
                  {erro}
                </div>
              )}

              <div className="form-field">
                <label htmlFor="login-email">
                  E-mail
                </label>

                <div className="login-input">
                  <MailIcon />

                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Seu e-mail"
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="login-senha">
                  Senha
                </label>

                <div className="login-input">
                  <LockIcon />

                  <input
                    id="login-senha"
                    type={mostrarSenha ? "text" : "password"}
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    placeholder="Sua senha"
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
                </div>
              </div>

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
                    Entrar
                    <span aria-hidden="true">→</span>
                  </>
                )}
              </button>
            </form>

            <footer className="login-footer">
              <span />
              <p>TecService · Gestão Inteligente</p>
            </footer>

          </div>
        </section>
      </section>
    </main>
  );
}
