import { useState, type FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function RegisterPage() {
  const { user, register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("As senhas não são iguais.");
      return;
    }

    setSubmitting(true);
    try {
      await register(name, email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível criar a conta.");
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
          <span className="eyebrow">Conta de aluno</span>
          <h1>Seu ponto de entrada para as monitorias.</h1>
          <p>O cadastro público cria somente contas de aluno. Professores e monitores são cadastrados por usuários autorizados.</p>
        </div>
        <div className="auth-mini-card">
          <strong>Simples e direto</strong>
          <span>Cadastro, disciplinas, agendamento e dúvidas.</span>
        </div>
      </section>

      <section className="auth-form-area">
        <form className="auth-card" onSubmit={handleSubmit}>
          <div>
            <span className="eyebrow">Comece agora</span>
            <h2>Criar conta</h2>
            <p>Preencha seus dados básicos.</p>
          </div>

          <label>Nome completo<input value={name} onChange={(e) => setName(e.target.value)} required /></label>
          <label>E-mail<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
          <label>Senha<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} /></label>
          <label>Confirmar senha<input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required minLength={6} /></label>

          {error && <div className="form-error">{error}</div>}
          <button className="primary-button" disabled={submitting}>{submitting ? "Criando..." : "Criar conta"}</button>
          <p className="auth-switch">Já tem uma conta? <Link to="/login">Faça login</Link></p>
        </form>
      </section>
    </div>
  );
}
