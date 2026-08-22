import { randomUUID } from "node:crypto";
import { Router } from "express";
import { requireAuth, requireRoles } from "../middleware/auth.js";
import { readJson, writeJson } from "../lib/jsonDb.js";
import type { Discipline, Slot, TutoringRequest, User } from "../types.js";

const router = Router();
router.use(requireAuth);

async function enrichRequests(requests: TutoringRequest[]) {
  const users = await readJson<User[]>("users.json", []);
  const disciplines = await readJson<Discipline[]>("disciplines.json", []);
  const slots = await readJson<Slot[]>("slots.json", []);

  return requests.map((request) => ({
    ...request,
    studentName: users.find((user) => user.id === request.studentId)?.name ?? "Aluno",
    monitorName: users.find((user) => user.id === request.monitorId)?.name ?? "Monitor",
    disciplineName: disciplines.find((discipline) => discipline.id === request.disciplineId)?.name ?? "Disciplina",
    slot: slots.find((slot) => slot.id === request.slotId) ?? null
  }));
}

router.get("/mine", async (req, res) => {
  const requests = await readJson<TutoringRequest[]>("requests.json", []);
  let filtered = requests;

  if (req.auth!.role === "ALUNO") {
    filtered = requests.filter((request) => request.studentId === req.auth!.userId);
  } else if (req.auth!.role === "MONITOR") {
    filtered = requests.filter((request) => request.monitorId === req.auth!.userId);
  }

  const enriched = await enrichRequests(filtered.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
  res.json(enriched);
});

router.post("/", requireRoles("ALUNO"), async (req, res) => {
  const { slotId, message = "" } = req.body as { slotId?: string; message?: string };

  if (!slotId) {
    return res.status(400).json({ message: "Selecione um horário." });
  }

  const slots = await readJson<Slot[]>("slots.json", []);
  const slot = slots.find((item) => item.id === slotId);

  if (!slot) {
    return res.status(404).json({ message: "Horário não encontrado." });
  }

  const requests = await readJson<TutoringRequest[]>("requests.json", []);
  const alreadyRequested = requests.some(
    (request) => request.studentId === req.auth!.userId && request.slotId === slotId && request.status !== "RECUSADA"
  );

  if (alreadyRequested) {
    return res.status(409).json({ message: "Você já solicitou este horário." });
  }

  const accepted = requests.some((request) => request.slotId === slotId && request.status === "ACEITA");
  if (accepted) {
    return res.status(409).json({ message: "Este horário já foi preenchido." });
  }

  const tutoringRequest: TutoringRequest = {
    id: randomUUID(),
    studentId: req.auth!.userId,
    monitorId: slot.monitorId,
    disciplineId: slot.disciplineId,
    slotId: slot.id,
    message: message.trim(),
    status: "PENDENTE",
    meetingLink: null,
    rejectionReason: null,
    createdAt: new Date().toISOString()
  };

  requests.push(tutoringRequest);
  await writeJson("requests.json", requests);
  res.status(201).json(tutoringRequest);
});

router.patch("/:id/accept", requireRoles("MONITOR"), async (req, res) => {
  const { meetingLink } = req.body as { meetingLink?: string };

  if (!meetingLink?.trim()) {
    return res.status(400).json({ message: "Informe o link da chamada." });
  }

  const requests = await readJson<TutoringRequest[]>("requests.json", []);
  const request = requests.find((item) => item.id === req.params.id);

  if (!request || request.monitorId !== req.auth!.userId) {
    return res.status(404).json({ message: "Solicitação não encontrada." });
  }

  request.status = "ACEITA";
  request.meetingLink = meetingLink.trim();
  request.rejectionReason = null;

  for (const other of requests) {
    if (other.id !== request.id && other.slotId === request.slotId && other.status === "PENDENTE") {
      other.status = "RECUSADA";
      other.rejectionReason = "Este horário foi preenchido por outra solicitação.";
    }
  }

  await writeJson("requests.json", requests);
  res.json(request);
});

router.patch("/:id/reject", requireRoles("MONITOR"), async (req, res) => {
  const { rejectionReason } = req.body as { rejectionReason?: string };

  if (!rejectionReason?.trim()) {
    return res.status(400).json({ message: "Informe o motivo da recusa." });
  }

  const requests = await readJson<TutoringRequest[]>("requests.json", []);
  const request = requests.find((item) => item.id === req.params.id);

  if (!request || request.monitorId !== req.auth!.userId) {
    return res.status(404).json({ message: "Solicitação não encontrada." });
  }

  request.status = "RECUSADA";
  request.rejectionReason = rejectionReason.trim();
  request.meetingLink = null;
  await writeJson("requests.json", requests);
  res.json(request);
});

export default router;
