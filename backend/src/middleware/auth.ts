import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import type { Role } from "../types.js";

const JWT_SECRET = process.env.JWT_SECRET ?? "studiff-prototype-secret-change-me";

type TokenPayload = {
  userId: string;
  role: Role;
};

declare global {
  namespace Express {
    interface Request {
      auth?: TokenPayload;
    }
  }
}

export function createToken(payload: TokenPayload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "8h" });
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Token de autenticação não informado." });
  }

  const token = authorization.slice("Bearer ".length);

  try {
    req.auth = jwt.verify(token, JWT_SECRET) as TokenPayload;
    next();
  } catch {
    return res.status(401).json({ message: "Token inválido ou expirado." });
  }
}

export function requireRoles(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.auth || !roles.includes(req.auth.role)) {
      return res.status(403).json({ message: "Você não tem permissão para realizar esta ação." });
    }

    next();
  };
}
