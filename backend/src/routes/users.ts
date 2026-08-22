import { randomUUID } from "node:crypto";

import { Router } from "express";

import bcrypt from "bcryptjs";

import { requireAuth, requireRoles } from "../middleware/auth.js";

import { readJson, writeJson } from "../lib/jsonDb.js";

import type { Role, User } from "../types.js";

import { toPublicUser } from "../utils/user.js";

const router = Router();

router.use(requireAuth);

router.get("/", requireRoles("ADMIN", "PROFESSOR"), async (req, res) => {
  const users = await readJson<User[]>("users.json", []);

  const allowed =
    req.auth!.role === "ADMIN"
      ? users
      : users.filter((user) => user.role === "MONITOR");

  res.json(allowed.map(toPublicUser));
});

type CreateManagedUserResult =
  | {
      error: string;
      status: 400 | 409;
    }
  | {
      user: ReturnType<typeof toPublicUser>;
    };

async function createManagedUser(
  role: Extract<Role, "PROFESSOR" | "MONITOR">,
  body: {
    name?: string;
    email?: string;
    password?: string;
    disciplineIds?: string[];
  }
): Promise<CreateManagedUserResult> {
  const { name, email, password, disciplineIds = [] } = body;

  if (!name?.trim() || !email?.trim() || !password) {
    return {
      error: "Nome, e-mail e senha são obrigatórios.",
      status: 400
    };
  }

  const users = await readJson<User[]>("users.json", []);

  const normalizedEmail = email.trim().toLowerCase();

  if (users.some((user) => user.email === normalizedEmail)) {
    return {
      error: "Já existe um usuário com este e-mail.",
      status: 409
    };
  }

  const user: User = {
    id: randomUUID(),
    name: name.trim(),
    email: normalizedEmail,
    passwordHash: await bcrypt.hash(password, 10),
    role,
    disciplineIds
  };

  users.push(user);

  await writeJson("users.json", users);

  return {
    user: toPublicUser(user)
  };
}

router.post(
  "/professors",
  requireRoles("ADMIN"),
  async (req, res) => {
    const result = await createManagedUser("PROFESSOR", req.body);

    if ("error" in result) {
      return res
        .status(result.status)
        .json({ message: result.error });
    }

    return res.status(201).json(result.user);
  }
);

router.post(
  "/monitors",
  requireRoles("ADMIN", "PROFESSOR"),
  async (req, res) => {
    const result = await createManagedUser("MONITOR", req.body);

    if ("error" in result) {
      return res
        .status(result.status)
        .json({ message: result.error });
    }

    return res.status(201).json(result.user);
  }
);

export default router;