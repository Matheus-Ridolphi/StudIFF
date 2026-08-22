import { useEffect, useState, type FormEvent } from "react";
import { apiFetch } from "../services/api";
import { useAuth } from "../context/AuthContext";
import type { Discipline, QuestionItem } from "../types";

export function QuestionsPage() {
  const { user } = useAuth();
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [disciplineId, setDisciplineId] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [answerText, setAnswerText] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState("");

  async function load() {
    const [disciplineData, questionData] = await Promise.all([
      apiFetch<Discipline[]>("/disciplines"),
      apiFetch<QuestionItem[]>("/questions")
    ]);
    setDisciplines(disciplineData);
    setQuestions(questionData);
    if (!disciplineId && disciplineData[0]) setDisciplineId(disciplineData[0].id);
  }

  useEffect(() => { load(); }, []);

  async function createQuestion(event: FormEvent) {
    event.preventDefault();
    setFeedback("");
    try {
      await apiFetch("/questions", { method: "POST", body: JSON.stringify({ disciplineId, title, body }) });
      setTitle(""); setBody(""); setFeedback("Dúvida publicada."); await load();
    } catch (err) { setFeedback(err instanceof Error ? err.message : "Erro ao publicar dúvida."); }
  }

  async function answer(questionId: string) {
    const text = answerText[questionId] ?? "";
    try {
      await apiFetch(`/questions/${questionId}/answers`, { method: "POST", body: JSON.stringify({ body: text }) });
      setAnswerText((old) => ({ ...old, [questionId]: "" })); await load();
    } catch (err) { setFeedback(err instanceof Error ? err.message : "Erro ao responder."); }
  }

  return (
    <div className="page-stack">
      <section className="page-heading"><span className="eyebrow">Comunidade acadêmica</span><h1>Dúvidas</h1><p>Alunos publicam dúvidas e monitores das disciplinas podem responder.</p></section>

      {user?.role === "ALUNO" && (
        <form className="compact-form" onSubmit={createQuestion}>
          <h2>Nova dúvida</h2>
          <select value={disciplineId} onChange={(e) => setDisciplineId(e.target.value)}>{disciplines.map((d) => <option value={d.id} key={d.id}>{d.name}</option>)}</select>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Título da dúvida" required />
          <textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Explique sua dúvida..." required />
          <button className="primary-button inline-button">Publicar dúvida</button>
        </form>
      )}

      {feedback && <div className="info-message">{feedback}</div>}

      <div className="question-list">
        {questions.map((question) => {
          const canAnswer = user?.role === "MONITOR" && user.disciplineIds.includes(question.disciplineId);
          return (
            <article className="question-card" key={question.id}>
              <div className="question-meta"><span>{question.disciplineName}</span><span>{question.studentName}</span></div>
              <h3>{question.title}</h3><p>{question.body}</p>
              <div className="answers-list">
                {question.answers.map((answer) => <div className="answer" key={answer.id}><strong>{answer.monitorName} • Monitor</strong><p>{answer.body}</p></div>)}
                {question.answers.length === 0 && <span className="muted">Ainda sem respostas.</span>}
              </div>
              {canAnswer && <div className="answer-form"><textarea value={answerText[question.id] ?? ""} onChange={(e) => setAnswerText((old) => ({ ...old, [question.id]: e.target.value }))} placeholder="Escreva sua resposta..." /><button className="secondary-button compact" onClick={() => answer(question.id)}>Responder</button></div>}
            </article>
          );
        })}
      </div>
    </div>
  );
}
