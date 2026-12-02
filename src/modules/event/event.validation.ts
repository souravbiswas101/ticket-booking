import { z } from "zod";

const requiredText = (field: string) =>
  z
    .string({ required_error: `${field} is required`, invalid_type_error: `${field} must be a string` })
    .trim()
    .min(1, `${field} is required`);

const dateField = z
  .string({ required_error: "date is required", invalid_type_error: "date must be a string" })
  .refine((value) => !Number.isNaN(Date.parse(value)), {
    message: "date must be a valid date-time",
  });

const totalSeatsField = z
  .number({ required_error: "total_seats is required", invalid_type_error: "total_seats must be a number" })
  .int("total_seats must be an integer")
  .positive("total_seats must be greater than 0");

const priceField = z
  .number({ required_error: "price is required", invalid_type_error: "price must be a number" })
  .min(0, "price must be 0 or greater");

export const createEventSchema = z.object({
  title: requiredText("title"),
  description: requiredText("description"),
  category: requiredText("category"),
  date: dateField,
  location: requiredText("location"),
  total_seats: totalSeatsField,
  price: priceField,
});

export const updateEventSchema = createEventSchema
  .partial()
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: "At least one field is required to update",
  });

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
