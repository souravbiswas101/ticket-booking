import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";
import type { CreateEventInput, UpdateEventInput } from "./event.validation";

const UPDATABLE_FIELDS = [
  "title",
  "description",
  "category",
  "date",
  "location",
  "total_seats",
  "price",
] as const;

const createEvent = async (payload: CreateEventInput, organizerId: number) => {
  const { title, description, category, date, location, total_seats, price } = payload;

  const result = await pool.query(
    `INSERT INTO events
       (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
     RETURNING *`,
    [title, description, category, date, location, total_seats, price, organizerId]
  );

  return result.rows[0];
};

const getAllEvents = async (search?: string) => {
  const term = search?.trim();

  if (term) {
    const result = await pool.query(
      `SELECT * FROM events
       WHERE title ILIKE $1 OR description ILIKE $1
       ORDER BY created_at DESC`,
      [`%${term}%`]
    );
    return result.rows;
  }

  const result = await pool.query("SELECT * FROM events ORDER BY created_at DESC");
  return result.rows;
};

const getEventById = async (id: number) => {
  const result = await pool.query(
    `SELECT e.*,
            u.id    AS org_id,
            u.name  AS org_name,
            u.email AS org_email
     FROM events e
     JOIN users u ON u.id = e.organizer_id
     WHERE e.id = $1`,
    [id]
  );

  const row = result.rows[0];
  if (!row) {
    throw new AppError(404, "Event not found");
  }

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    date: row.date,
    location: row.location,
    total_seats: row.total_seats,
    available_seats: row.available_seats,
    price: row.price,
    organizer_id: row.organizer_id,
    organizer: {
      id: row.org_id,
      name: row.org_name,
      email: row.org_email,
    },
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
};

const updateEvent = async (id: number, userId: number, payload: UpdateEventInput) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. exists? (404)  2. owner? (403)
    const found = await client.query("SELECT * FROM events WHERE id = $1 FOR UPDATE", [id]);
    const event = found.rows[0];
    if (!event) {
      throw new AppError(404, "Event not found");
    }
    if (event.organizer_id !== userId) {
      throw new AppError(403, "Forbidden: you can only update your own events");
    }

    // Build "SET col = $n" only from the fields that were sent
    const setParts: string[] = [];
    const values: unknown[] = [];

    for (const field of UPDATABLE_FIELDS) {
      const value = payload[field];
      if (value !== undefined) {
        values.push(value);
        setParts.push(`${field} = $${values.length}`);
      }
    }

    // Seat adjustment rule
    if (payload.total_seats !== undefined) {
      const soldResult = await client.query(
        `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
         FROM bookings
         WHERE event_id = $1 AND status = 'confirmed'`,
        [id]
      );
      const sold = Number(soldResult.rows[0].sold);
      const newAvailable = payload.total_seats - sold;

      if (newAvailable < 0) {
        throw new AppError(
          400,
          `total_seats cannot be lower than tickets already sold (${sold})`
        );
      }

      values.push(newAvailable);
      setParts.push(`available_seats = $${values.length}`);
    }

    setParts.push("updated_at = NOW()");
    values.push(id);

    const updated = await client.query(
      `UPDATE events SET ${setParts.join(", ")} WHERE id = $${values.length} RETURNING *`,
      values
    );

    await client.query("COMMIT");
    return updated.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const deleteEvent = async (id: number, userId: number) => {
  const found = await pool.query("SELECT id, organizer_id FROM events WHERE id = $1", [id]);
  const event = found.rows[0];

  if (!event) {
    throw new AppError(404, "Event not found");
  }
  if (event.organizer_id !== userId) {
    throw new AppError(403, "Forbidden: you can only delete your own events");
  }

  const confirmed = await pool.query(
    "SELECT COUNT(*) AS count FROM bookings WHERE event_id = $1 AND status = 'confirmed'",
    [id]
  );
  if (Number(confirmed.rows[0].count) > 0) {
    throw new AppError(400, "Cannot delete an event that has confirmed bookings");
  }

  // cancelled bookings are removed automatically (ON DELETE CASCADE)
  await pool.query("DELETE FROM events WHERE id = $1", [id]);
};

export const eventService = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
