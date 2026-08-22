import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../services/api";
import type { Discipline, User } from "../types";

export function UsersPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);
  const [kind, setKind] = useState<"PROFESSOR" | "MONITOR">(user?.role === "ADMIN" ? "PROFESSOR" : "MONITOR");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [disciplineIds, setDisciplineIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState("");

  async function load() {
    const [userData, disciplineData] = await Promise.all([apiFetch<User[]>("/users"), apiFetch<Discipline[]>("/disciplines")]);
    setUsers(userData); setDisciplines(disciplineData);
  }

  useEffect(() => { load(); }, []);

  function toggleDiscipline(id: string) {
    setDisciplineIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setFeedback("");
    const endpoint = kind === "PROFESSOR" ? "/users/professors" : "/users/monitors";
    try {
      await apiFetch(endpoint, { method: "POST", body: JSON.stringify({ name, email, password, disciplineIds }) });
      setName(""); setEmail(""); setPassword(""); setDisciplineIds([]); setFeedback(`${kind === "PROFESSOR" ? "Professor" : "Monitor"} cadastrado.`); await load();
    } catch (err) { setFeedback(err instanceof Error ? err.message : "Erro ao cadastrar usuário."); }
  }

  return (
    <div className="page-stack">
      <section className="page-heading"><span className="eyebrow">Gerenciamento</span><h1>Usuários</h1><p>{user?.role === "ADMIN" ? "Cadastre professores e monitores." : "Cadastre novos monitores."}</p></section>
      <div className="two-panel-grid">
        <form className="detail-card" onSubmit={submit}>
          <h2>Novo cadastro</h2>
          {user?.role === "ADMIN" && <label>Perfil<select value={kind} onChange={(e) => setKind(e.target.value as "PROFESSOR" | "MONITOR")}><option value="PROFESSOR">Professor</option><option value="MONITOR">Monitor</option></select></label>}
          <label>Nome<input value={name} onChange={(e) => setName(e.target.value)} required /></label>
          <label>E-mail<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
          <label>Senha inicial<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required /></label>
          <fieldset><legend>Disciplinas vinculadas</legend>{disciplines.map((discipline) => <label className="checkbox-row" key={discipline.id}><input type="checkbox" checked={disciplineIds.includes(discipline.id)} onChange={() => toggleDiscipline(discipline.id)} />{discipline.name}</label>)}</fieldset>
          {feedback && <div className="info-message">{feedback}</div>}
          <button className="primary-button">Cadastrar</button>
        </form>

        <div className="list-panel">
          {users.map((managedUser) => <div className="user-row" key={managedUser.id}><div className="avatar">{managedUser.name.slice(0, 1)}</div><div><strong>{managedUser.name}</strong><span>{managedUser.email}</span></div><span className="role-pill">{managedUser.role}</span></div>)}
        </div>
      </div>
    </div>
  );
}
