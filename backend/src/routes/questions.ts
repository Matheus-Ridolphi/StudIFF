import { randomUUID } from "node:crypto";
import { Router } from "express";
import { requireAuth, requireRoles } from "../middleware/auth.js";
import { readJson, writeJson } from "../lib/jsonDb.js";
import type { Answer, Discipline, Question, User } from "../types.js";

const router = Router();
router.use(requireAuth);

router.get("/", async (req, res) => {
  const disciplineId = typeof req.query.disciplineId === "string" ? req.query.disciplineId : undefined;
  const questions = await readJson<Question[]>("questions.json", []);
  const answers = await readJson<Answer[]>("answers.json", []);
  const users = await readJson<User[]>("users.json", []);
  const disciplines = await readJson<Discipline[]>("disciplines.json", []);

  const filtered = disciplineId ? questions.filter((question) => question.disciplineId === disciplineId) : questions;

  const result = filtered
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((question) => ({
      ...question,
      studentName: users.find((user) => user.id === question.studentId)?.name ?? "Aluno",
      disciplineName: disciplines.find((discipline) => discipline.id === question.disciplineId)?.name ?? "Disciplina",
      answers: answers
        .filter((answer) => answer.questionId === question.id)
        .map((answer) => ({
          ...answer,
          monitorName: users.find((user) => user.id === answer.monitorId)?.name ?? "Monitor"
        }))
    }));

  res.json(result);
});

router.post("/", requireRoles("ALUNO"), async (req, res) => {
  const { disciplineId, title, body } = req.body as { disciplineId?: string; title?: string; body?: string };

  if (!disciplineId || !title?.trim() || !body?.trim()) {
    return res.status(400).json({ message: "Disciplina, título e descrição são obrigatórios." });
  }

  const questions = await readJson<Question[]>("questions.json", []);
  const question: Question = {
    id: randomUUID(),
    studentId: req.auth!.userId,
    disciplineId,
    title: title.trim(),
    body: body.trim(),
    createdAt: new Date().toISOString()
  };

  questions.push(question);
  await writeJson("questions.json", questions);
  res.status(201).json(question);
});

router.post("/:id/answers", requireRoles("MONITOR"), async (req, res) => {
  const { body } = req.body as { body?: string };

  if (!body?.trim()) {
    return res.status(400).json({ message: "Digite uma resposta." });
  }

  const questions = await readJson<Question[]>("questions.json", []);
  const question = questions.find((item) => item.id === req.params.id);

  if (!question) {
    return res.status(404).json({ message: "Dúvida não encontrada." });
  }

  const users = await readJson<User[]>("users.json", []);
  const monitor = users.find((user) => user.id === req.auth!.userId);

  if (!monitor?.disciplineIds.includes(question.disciplineId)) {
    return res.status(403).json({ message: "Você só pode responder dúvidas das suas disciplinas." });
  }

  const answers = await readJson<Answer[]>("answers.json", []);
  const answer: Answer = {
    id: randomUUID(),
    questionId: question.id,
    monitorId: req.auth!.userId,
    body: body.trim(),
    createdAt: new Date().toISOString()
  };

  answers.push(answer);
  await writeJson("answers.json", answers);
  res.status(201).json(answer);
});

export default router;
