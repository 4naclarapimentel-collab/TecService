import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Login.css';

export function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setErro('');

    try {
      const response = await fetch('http://localhost:3000/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, senha }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Falha ao realizar login');
      }

      // Salva o token JWT e dados no localStorage
      localStorage.setItem('token', data.token);
      localStorage.setItem('usuario', JSON.stringify(data.usuario));

      // Redireciona para a página principal (Home)
      navigate('/home');
    } catch (err) {
      setErro(err.message);
    }
  };

  return (
    <div className="login-container">
      <form onSubmit={handleLogin} className="login-card">
        <h2>Acesso ao Sistema</h2>
        {erro && <div className="erro-message">{erro}</div>}
        
        <div className="input-group">
          <label>E-mail</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Digite seu e-mail"
            required
          />
        </div>

        <div className="input-group">
          <label>Senha</label>
          <input
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            placeholder="Digite sua senha"
            required
          />
        </div>

        <button type="submit" className="btn-login">Entrar</button>

        {/* Redireciona para o CadastroCliente */}
        <div style={{ marginTop: '15px', textAlign: 'center' }}>
          <p style={{ fontSize: '14px', color: '#555' }}>
            Primeiro acesso?{' '}
            <span 
              onClick={() => navigate('/CadastroCliente')} 
              style={{ color: '#007bff', cursor: 'pointer', fontWeight: 'bold', textDecoration: 'underline' }}
            >
              Cadastre-se aqui
            </span>
          </p>
        </div>
      </form>
    </div>
  );
}