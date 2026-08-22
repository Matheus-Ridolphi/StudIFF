import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../services/api";
import type { Discipline, RequestItem } from "../types";

export function HomePage() {
  const { user } = useAuth();
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);
  const [requests, setRequests] = useState<RequestItem[]>([]);

  useEffect(() => {
    apiFetch<Discipline[]>("/disciplines").then(setDisciplines);
    if (user?.role === "ALUNO" || user?.role === "MONITOR") {
      apiFetch<RequestItem[]>("/requests/mine").then(setRequests);
    }
  }, [user?.role]);

  return (
    <div className="page-stack">
      <section className="page-heading">
        <span className="eyebrow">Sistemas de Informação</span>
        <h1>Olá, {user?.name.split(" ")[0]}!</h1>
        <p>{user?.role === "ALUNO" ? "Escolha uma disciplina para encontrar um monitor." : "Acompanhe as principais áreas do StudIFF."}</p>
      </section>

      <section>
        <div className="section-title-row">
          <div>
            <h2>Disciplinas</h2>
            <p>Protótipo com três disciplinas do curso.</p>
          </div>
          <Link className="text-link" to="/disciplinas">Ver todas</Link>
        </div>

        <div className="card-grid three-columns">
          {disciplines.map((discipline) => (
            <article className="simple-card" key={discipline.id}>
              <span className="card-code">{discipline.code}</span>
              <h3>{discipline.name}</h3>
              <p>{discipline.monitorCount} monitor(es) • {discipline.futureSlotCount} horário(s)</p>
              <Link className="secondary-button" to={`/disciplinas/${discipline.id}`}>Ver monitores</Link>
            </article>
          ))}
        </div>
      </section>

      {(user?.role === "ALUNO" || user?.role === "MONITOR") && (
        <section>
          <div className="section-title-row"><div><h2>Resumo</h2><p>Somente o que precisa da sua atenção.</p></div></div>
          <div className="summary-row">
            <div className="summary-card"><strong>{requests.filter((r) => r.status === "PENDENTE").length}</strong><span>Pendentes</span></div>
            <div className="summary-card"><strong>{requests.filter((r) => r.status === "ACEITA").length}</strong><span>Aceitas</span></div>
            <div className="summary-card"><strong>{requests.filter((r) => r.status === "RECUSADA").length}</strong><span>Recusadas</span></div>
          </div>
        </section>
      )}

      {(user?.role === "ADMIN" || user?.role === "PROFESSOR") && (
        <section className="info-panel">
          <h2>Gerenciamento de usuários</h2>
          <p>{user.role === "ADMIN" ? "Cadastre professores e monitores do sistema." : "Cadastre monitores vinculados às disciplinas."}</p>
          <Link className="primary-button inline-button" to="/usuarios">Abrir gerenciamento</Link>
        </section>
      )}
    </div>
  );
}
