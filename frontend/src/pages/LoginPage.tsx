import { useState, type FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function LoginPage() {
  const { user, login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await login(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível entrar.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-intro">
        <div className="auth-logo">
          <img
            src="/logo-iff.png"
            alt="Instituto Federal Fluminense"
            className="auth-logo-image"
          />

          <span className="auth-brand-name">StudIFF</span>
        </div>
        <div>
          <span className="eyebrow">Monitoria acadêmica</span>
          <h1>Encontre ajuda para estudar no momento certo.</h1>
          <p>Consulte disciplinas, veja horários dos monitores e envie sua solicitação de monitoria.</p>
        </div>
        <div className="auth-mini-card">
          <strong>Protótipo do curso</strong>
          <span>Sistemas de Informação</span>
        </div>
      </section>

      <section className="auth-form-area">
        <form className="auth-card" onSubmit={handleSubmit}>
          <div>
            <span className="eyebrow">Bem-vindo de volta</span>
            <h2>Entrar</h2>
            <p>Acesse sua conta para continuar.</p>
          </div>

          <label>
            E-mail
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="seu@email.com" required />
          </label>

          <label>
            Senha
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Sua senha" required />
          </label>

          {error && <div className="form-error">{error}</div>}

          <button className="primary-button" disabled={submitting}>
            {submitting ? "Entrando..." : "Entrar"}
          </button>

          <p className="auth-switch">Ainda não tem conta? <Link to="/cadastro">Cadastre-se como aluno</Link></p>

          <div className="demo-box">
            <strong>Acesso rápido para testar</strong>
            <span>Aluno: aluno@studiff.com / Aluno123!</span>
            <span>Monitor: monitor@studiff.com / Monitor123!</span>
          </div>
        </form>
      </section>
    </div>
  );
}
