import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { readJson } from "../lib/jsonDb.js";
import type { Discipline, Slot, TutoringRequest, User } from "../types.js";
import { toPublicUser } from "../utils/user.js";

const router = Router();
router.use(requireAuth);

router.get("/", async (_req, res) => {
  const disciplines = await readJson<Discipline[]>("disciplines.json", []);
  const users = await readJson<User[]>("users.json", []);
  const slots = await readJson<Slot[]>("slots.json", []);
  const requests = await readJson<TutoringRequest[]>("requests.json", []);
  const acceptedSlotIds = new Set(requests.filter((request) => request.status === "ACEITA").map((request) => request.slotId));
  const today = new Date().toISOString().slice(0, 10);

  const result = disciplines.map((discipline) => ({
    ...discipline,
    monitorCount: users.filter((user) => user.role === "MONITOR" && user.disciplineIds.includes(discipline.id)).length,
    futureSlotCount: slots.filter((slot) => slot.disciplineId === discipline.id && slot.date >= today && !acceptedSlotIds.has(slot.id)).length
  }));

  res.json(result);
});

router.get("/:id", async (req, res) => {
  const disciplines = await readJson<Discipline[]>("disciplines.json", []);
  const users = await readJson<User[]>("users.json", []);
  const slots = await readJson<Slot[]>("slots.json", []);
  const requests = await readJson<TutoringRequest[]>("requests.json", []);
  const acceptedSlotIds = new Set(requests.filter((request) => request.status === "ACEITA").map((request) => request.slotId));
  const discipline = disciplines.find((item) => item.id === req.params.id);

  if (!discipline) {
    return res.status(404).json({ message: "Disciplina não encontrada." });
  }

  const today = new Date().toISOString().slice(0, 10);
  const monitors = users
    .filter((user) => user.role === "MONITOR" && user.disciplineIds.includes(discipline.id))
    .map((monitor) => ({
      ...toPublicUser(monitor),
      slots: slots
        .filter((slot) => slot.monitorId === monitor.id && slot.disciplineId === discipline.id && slot.date >= today && !acceptedSlotIds.has(slot.id))
        .sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`))
    }));

  res.json({ discipline, monitors });
});

export default router;
