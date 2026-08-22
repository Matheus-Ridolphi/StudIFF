import { useEffect, useState } from "react";
import { apiFetch } from "../services/api";
import type { RequestItem } from "../types";
import { StatusBadge } from "../components/StatusBadge";

export function MyRequestsPage() {
  const [requests, setRequests] = useState<RequestItem[]>([]);

  useEffect(() => {
    apiFetch<RequestItem[]>("/requests/mine").then(setRequests);
  }, []);

  return (
    <div className="page-stack">
      <section className="page-heading"><span className="eyebrow">Aluno</span><h1>Minhas solicitações</h1><p>Acompanhe a resposta de cada monitoria solicitada.</p></section>
      <div className="list-panel">
        {requests.length === 0 && <div className="empty-state">Você ainda não solicitou nenhuma monitoria.</div>}
        {requests.map((request) => (
          <article className="request-row" key={request.id}>
            <div className="request-main"><h3>{request.disciplineName}</h3><span>Monitor: {request.monitorName}</span>{request.slot && <span>{request.slot.date} • {request.slot.startTime} - {request.slot.endTime}</span>}</div>
            <StatusBadge status={request.status} />
            {request.status === "ACEITA" && request.meetingLink && <a className="primary-button inline-button" href={request.meetingLink} target="_blank" rel="noreferrer">Abrir chamada</a>}
            {request.status === "RECUSADA" && <p className="request-note"><strong>Motivo:</strong> {request.rejectionReason}</p>}
          </article>
        ))}
      </div>
    </div>
  );
}
