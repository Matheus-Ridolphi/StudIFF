import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../services/api";
import type { Discipline } from "../types";

export function DisciplinesPage() {
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);

  useEffect(() => {
    apiFetch<Discipline[]>("/disciplines").then(setDisciplines);
  }, []);

  return (
    <div className="page-stack">
      <section className="page-heading">
        <span className="eyebrow">Sistemas de Informação</span>
        <h1>Disciplinas</h1>
        <p>Escolha uma disciplina para consultar monitores e horários disponíveis.</p>
      </section>

      <div className="card-grid three-columns">
        {disciplines.map((discipline) => (
          <article className="simple-card" key={discipline.id}>
            <span className="card-code">{discipline.code}</span>
            <h3>{discipline.name}</h3>
            <p>{discipline.monitorCount} monitor(es) disponível(is)</p>
            <Link className="primary-button inline-button" to={`/disciplinas/${discipline.id}`}>Abrir disciplina</Link>
          </article>
        ))}
      </div>
    </div>
  );
}
