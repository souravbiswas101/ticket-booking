import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { AppError } from "../utils/AppError";
import type { AuthUser, UserRole } from "../types/express";

// Verifies the JWT. Accepts both "Bearer <token>" and "<token>".
export const auth = (req: Request, _res: Response, next: NextFunction): void => {
  const header = req.headers.authorization;

  if (!header || !header.trim()) {
    throw new AppError(401, "Unauthorized: token is missing");
  }

  const raw = header.trim();
  const token = raw.toLowerCase().startsWith("bearer ") ? raw.slice(7).trim() : raw;

  if (!token) {
    throw new AppError(401, "Unauthorized: token is missing");
  }

  let decoded: string | jwt.JwtPayload;
  try {
    decoded = jwt.verify(token, env.JWT_SECRET);
  } catch {
    throw new AppError(401, "Unauthorized: invalid or expired token");
  }

  if (
    typeof decoded !== "object" ||
    typeof decoded.id !== "number" ||
    (decoded.role !== "attendee" && decoded.role !== "organizer")
  ) {
    throw new AppError(401, "Unauthorized: invalid token payload");
  }

  const user: AuthUser = { id: decoded.id, role: decoded.role as UserRole };
  req.user = user;
  next();
};

// Allows only the given roles. Must be used after `auth`.
export const authorize =
  (...roles: UserRole[]) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new AppError(401, "Unauthorized");
    }
    if (!roles.includes(req.user.role)) {
      throw new AppError(403, "Forbidden: you do not have permission to perform this action");
    }
    next();
  };
