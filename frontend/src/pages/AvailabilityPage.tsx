import { useEffect, useState, type FormEvent } from "react";
import { apiFetch } from "../services/api";
import { useAuth } from "../context/AuthContext";
import type { Discipline, Slot } from "../types";

export function AvailabilityPage() {
  const { user } = useAuth();
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [disciplineId, setDisciplineId] = useState(user?.disciplineIds[0] ?? "");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [feedback, setFeedback] = useState("");

  async function load() {
    const [allDisciplines, mySlots] = await Promise.all([
      apiFetch<Discipline[]>("/disciplines"),
      apiFetch<Slot[]>("/slots/mine")
    ]);
    setDisciplines(allDisciplines.filter((d) => user?.disciplineIds.includes(d.id)));
    setSlots(mySlots.sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`)));
  }

  useEffect(() => { load(); }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setFeedback("");
    try {
      await apiFetch("/slots", { method: "POST", body: JSON.stringify({ disciplineId, date, startTime, endTime }) });
      setDate(""); setStartTime(""); setEndTime("");
      setFeedback("Horário adicionado.");
      await load();
    } catch (err) { setFeedback(err instanceof Error ? err.message : "Erro ao salvar horário."); }
  }

  async function remove(id: string) {
    await apiFetch(`/slots/${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <div className="page-stack">
      <section className="page-heading"><span className="eyebrow">Monitor</span><h1>Meus horários</h1><p>Cadastre os horários em que você pode realizar monitorias.</p></section>
      <div className="two-panel-grid">
        <form className="detail-card" onSubmit={submit}>
          <h2>Novo horário</h2>
          <label>Disciplina<select value={disciplineId} onChange={(e) => setDisciplineId(e.target.value)} required><option value="">Selecione</option>{disciplines.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
          <label>Data<input type="date" value={date} onChange={(e) => setDate(e.target.value)} required /></label>
          <div className="form-row"><label>Início<input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} required /></label><label>Fim<input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} required /></label></div>
          {feedback && <div className="info-message">{feedback}</div>}
          <button className="primary-button">Adicionar horário</button>
        </form>

        <div className="list-panel">
          {slots.length === 0 && <div className="empty-state">Nenhum horário cadastrado.</div>}
          {slots.map((slot) => <div className="slot-management-row" key={slot.id}><div><strong>{disciplines.find((d) => d.id === slot.disciplineId)?.name ?? "Disciplina"}</strong><span>{slot.date} • {slot.startTime} - {slot.endTime}</span></div><button className="text-danger" onClick={() => remove(slot.id)}>Remover</button></div>)}
        </div>
      </div>
    </div>
  );
}
