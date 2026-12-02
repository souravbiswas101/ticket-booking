import type { NextFunction, Request, Response } from "express";
import type { ZodTypeAny } from "zod";

// Validates req.body with a Zod schema and replaces it with the parsed value.
// If validation fails, the ZodError goes to the error middleware (400).
export const validateBody =
  (schema: ZodTypeAny) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    req.body = schema.parse(req.body ?? {});
    next();
  };
