import { AppError } from "./AppError";

// Converts a route param like "5" into a positive integer, otherwise 400.
export const parseId = (value: string | undefined): number => {
  const id = Number(value);
  if (!value || !Number.isInteger(id) || id <= 0) {
    throw new AppError(400, "Invalid id", [
      { field: "id", message: "Id must be a positive integer" },
    ]);
  }
  return id;
};
