import { Router } from "express";
import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import { createToken, requireAuth } from "../middleware/auth.js";
import { readJson, writeJson } from "../lib/jsonDb.js";
import type { User } from "../types.js";
import { toPublicUser } from "../utils/user.js";

const router = Router();
const USERS_FILE = "users.json";

router.post("/register", async (req, res) => {
  const { name, email, password } = req.body as { name?: string; email?: string; password?: string };

  if (!name?.trim() || !email?.trim() || !password) {
    return res.status(400).json({ message: "Nome, e-mail e senha são obrigatórios." });
  }

  if (password.length < 6) {
    return res.status(400).json({ message: "A senha precisa ter pelo menos 6 caracteres." });
  }

  const users = await readJson<User[]>(USERS_FILE, []);
  const normalizedEmail = email.trim().toLowerCase();

  if (users.some((user) => user.email === normalizedEmail)) {
    return res.status(409).json({ message: "Já existe uma conta com este e-mail." });
  }

  const user: User = {
    id: randomUUID(),
    name: name.trim(),
    email: normalizedEmail,
    passwordHash: await bcrypt.hash(password, 10),
    role: "ALUNO",
    disciplineIds: []
  };

  users.push(user);
  await writeJson(USERS_FILE, users);

  const token = createToken({ userId: user.id, role: user.role });
  return res.status(201).json({ token, user: toPublicUser(user) });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body as { email?: string; password?: string };

  if (!email || !password) {
    return res.status(400).json({ message: "Informe e-mail e senha." });
  }

  const users = await readJson<User[]>(USERS_FILE, []);
  const user = users.find((item) => item.email === email.trim().toLowerCase());

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ message: "E-mail ou senha incorretos." });
  }

  const token = createToken({ userId: user.id, role: user.role });
  return res.json({ token, user: toPublicUser(user) });
});

router.get("/me", requireAuth, async (req, res) => {
  const users = await readJson<User[]>(USERS_FILE, []);
  const user = users.find((item) => item.id === req.auth!.userId);

  if (!user) {
    return res.status(404).json({ message: "Usuário não encontrado." });
  }

  return res.json({ user: toPublicUser(user) });
});

export default router;
