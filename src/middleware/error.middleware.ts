import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { AppError, type ErrorDetail } from "../utils/AppError";

interface PgLikeError {
  code?: string;
  type?: string;
  status?: number;
}

// 404 handler for unknown routes
export const notFound = (req: Request, res: Response): void => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

// Centralized error handler (must have 4 parameters)
export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  // 1. Our own errors
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors ? { errors: err.errors } : {}),
    });
    return;
  }

  // 2. Zod validation errors
  if (err instanceof ZodError) {
    const errors: ErrorDetail[] = err.issues.map((issue) => ({
      field: issue.path.length ? issue.path.join(".") : "body",
      message: issue.message,
    }));
    res.status(400).json({ success: false, message: "Validation Error", errors });
    return;
  }

  const e = (typeof err === "object" && err !== null ? err : {}) as PgLikeError;

  // 3. Broken JSON body
  if (e.type === "entity.parse.failed") {
    res.status(400).json({ success: false, message: "Invalid JSON in request body" });
    return;
  }

  // 4. PostgreSQL constraint errors (never expose raw SQL messages)
  switch (e.code) {
    case "23505":
      res.status(409).json({ success: false, message: "Resource already exists" });
      return;
    case "23503":
      res.status(400).json({ success: false, message: "Related resource does not exist" });
      return;
    case "23514":
    case "23502":
    case "22P02":
    case "22007":
    case "22008":
    case "22003":
      res.status(400).json({ success: false, message: "Invalid input data" });
      return;
  }

  // 5. Anything else
  console.error(err);
  res.status(500).json({ success: false, message: "Internal Server Error" });
};
