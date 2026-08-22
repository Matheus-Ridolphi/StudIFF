import { useEffect, useState } from "react";
import { apiFetch } from "../services/api";
import type { RequestItem } from "../types";
import { StatusBadge } from "../components/StatusBadge";

export function MonitorRequestsPage() {
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [selected, setSelected] = useState<RequestItem | null>(null);
  const [meetingLink, setMeetingLink] = useState("");
  const [reason, setReason] = useState("");
  const [feedback, setFeedback] = useState("");

  async function load() {
    const data = await apiFetch<RequestItem[]>("/requests/mine");
    setRequests(data);
    if (selected) setSelected(data.find((item) => item.id === selected.id) ?? null);
  }

  useEffect(() => { load(); }, []);

  async function accept() {
    if (!selected) return;
    setFeedback("");
    try {
      await apiFetch(`/requests/${selected.id}/accept`, { method: "PATCH", body: JSON.stringify({ meetingLink }) });
      setMeetingLink("");
      setFeedback("Solicitação aceita.");
      await load();
    } catch (err) { setFeedback(err instanceof Error ? err.message : "Erro ao aceitar."); }
  }

  async function reject() {
    if (!selected) return;
    setFeedback("");
    try {
      await apiFetch(`/requests/${selected.id}/reject`, { method: "PATCH", body: JSON.stringify({ rejectionReason: reason }) });
      setReason("");
      setFeedback("Solicitação recusada.");
      await load();
    } catch (err) { setFeedback(err instanceof Error ? err.message : "Erro ao recusar."); }
  }

  return (
    <div className="page-stack">
      <section className="page-heading"><span className="eyebrow">Monitor</span><h1>Solicitações</h1><p>Aceite ou recuse os pedidos enviados pelos alunos.</p></section>
      <div className="two-panel-grid">
        <div className="list-panel">
          {requests.length === 0 && <div className="empty-state">Nenhuma solicitação recebida.</div>}
          {requests.map((request) => (
            <button className={`request-select ${selected?.id === request.id ? "selected" : ""}`} key={request.id} onClick={() => { setSelected(request); setFeedback(""); }}>
              <div><strong>{request.studentName}</strong><span>{request.disciplineName}</span>{request.slot && <span>{request.slot.date} • {request.slot.startTime}</span>}</div>
              <StatusBadge status={request.status} />
            </button>
          ))}
        </div>

        <aside className="detail-card">
          {!selected ? <div className="empty-state">Selecione uma solicitação.</div> : (
            <>
              <div><span className="eyebrow">Detalhes</span><h2>{selected.studentName}</h2><p>{selected.disciplineName}</p></div>
              {selected.message && <div className="student-message"><strong>Mensagem do aluno</strong><p>{selected.message}</p></div>}
              {selected.status === "PENDENTE" && (
                <>
                  <label>Link da chamada<input value={meetingLink} onChange={(e) => setMeetingLink(e.target.value)} placeholder="https://meet.google.com/..." /></label>
                  <button className="primary-button" onClick={accept}>Aceitar e enviar link</button>
                  <div className="divider">ou</div>
                  <label>Motivo da recusa<textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Explique brevemente o motivo." /></label>
                  <button className="danger-button" onClick={reject}>Recusar solicitação</button>
                </>
              )}
              {selected.status === "ACEITA" && <div className="info-message">Aceita. Link: {selected.meetingLink}</div>}
              {selected.status === "RECUSADA" && <div className="info-message">Recusada: {selected.rejectionReason}</div>}
              {feedback && <div className="info-message">{feedback}</div>}
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
