import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../services/api";
import type { Discipline, MonitorWithSlots } from "../types";

type DetailResponse = { discipline: Discipline; monitors: MonitorWithSlots[] };

function formatDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit" });
}

export function DisciplineDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [data, setData] = useState<DetailResponse | null>(null);
  const [message, setMessage] = useState("");
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    if (id) apiFetch<DetailResponse>(`/disciplines/${id}`).then(setData);
  }, [id]);

  async function requestSlot(slotId: string) {
    setFeedback("");
    try {
      await apiFetch("/requests", { method: "POST", body: JSON.stringify({ slotId, message }) });
      setFeedback("Solicitação enviada. Agora o monitor poderá aceitar ou recusar.");
      setMessage("");
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Erro ao solicitar horário.");
    }
  }

  if (!data) return <div className="center-message">Carregando disciplina...</div>;

  return (
    <div className="page-stack">
      <section className="page-heading">
        <button className="back-button" onClick={() => navigate(-1)}>← Voltar</button>
        <span className="eyebrow">{data.discipline.code}</span>
        <h1>{data.discipline.name}</h1>
        <p>Veja os monitores vinculados e os próximos horários.</p>
      </section>

      {user?.role === "ALUNO" && (
        <label className="message-field">
          Mensagem opcional para o monitor
          <textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Ex.: Estou com dúvida em herança e polimorfismo." />
        </label>
      )}

      {feedback && <div className="info-message">{feedback}</div>}

      <div className="monitor-list">
        {data.monitors.length === 0 && <div className="empty-state">Nenhum monitor cadastrado para esta disciplina.</div>}
        {data.monitors.map((monitor) => (
          <article className="monitor-card" key={monitor.id}>
            <div className="monitor-header">
              <div className="avatar">{monitor.name.slice(0, 1)}</div>
              <div><h3>{monitor.name}</h3><span>{monitor.email}</span></div>
            </div>

            <div className="slot-list">
              {monitor.slots.length === 0 && <span className="muted">Sem horários futuros.</span>}
              {monitor.slots.map((slot) => (
                <div className="slot-row" key={slot.id}>
                  <div><strong>{formatDate(slot.date)}</strong><span>{slot.startTime} - {slot.endTime}</span></div>
                  {user?.role === "ALUNO" && <button className="secondary-button compact" onClick={() => requestSlot(slot.id)}>Solicitar</button>}
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
