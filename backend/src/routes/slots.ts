import { randomUUID } from "node:crypto";
import { Router } from "express";
import { requireAuth, requireRoles } from "../middleware/auth.js";
import { readJson, writeJson } from "../lib/jsonDb.js";
import type { Slot, User } from "../types.js";

const router = Router();
router.use(requireAuth);

router.get("/mine", requireRoles("MONITOR"), async (req, res) => {
  const slots = await readJson<Slot[]>("slots.json", []);
  res.json(slots.filter((slot) => slot.monitorId === req.auth!.userId));
});

router.post("/", requireRoles("MONITOR"), async (req, res) => {
  const { disciplineId, date, startTime, endTime } = req.body as {
    disciplineId?: string;
    date?: string;
    startTime?: string;
    endTime?: string;
  };

  if (!disciplineId || !date || !startTime || !endTime) {
    return res.status(400).json({ message: "Disciplina, data e horários são obrigatórios." });
  }

  if (endTime <= startTime) {
    return res.status(400).json({ message: "O horário final deve ser posterior ao inicial." });
  }

  const users = await readJson<User[]>("users.json", []);
  const monitor = users.find((user) => user.id === req.auth!.userId);

  if (!monitor?.disciplineIds.includes(disciplineId)) {
    return res.status(403).json({ message: "Você não está vinculado a esta disciplina." });
  }

  const slots = await readJson<Slot[]>("slots.json", []);
  const slot: Slot = {
    id: randomUUID(),
    monitorId: req.auth!.userId,
    disciplineId,
    date,
    startTime,
    endTime
  };

  slots.push(slot);
  await writeJson("slots.json", slots);
  res.status(201).json(slot);
});

router.delete("/:id", requireRoles("MONITOR"), async (req, res) => {
  const slots = await readJson<Slot[]>("slots.json", []);
  const target = slots.find((slot) => slot.id === req.params.id);

  if (!target || target.monitorId !== req.auth!.userId) {
    return res.status(404).json({ message: "Horário não encontrado." });
  }

  await writeJson("slots.json", slots.filter((slot) => slot.id !== target.id));
  res.status(204).send();
});

export default router;
