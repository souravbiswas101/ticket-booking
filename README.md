# 🎉 EventHive API

Event & Ticket Booking Platform backend built with **Node.js, Express 5, TypeScript, PostgreSQL (raw SQL with `pg`), JWT and bcrypt**.

- **Live URL:** https://YOUR-APP.onrender.com
- **Interview Video:** https://YOUR-VIDEO-LINK

---

## ✨ Features

- Signup / login with hashed passwords (bcrypt) and JWT authentication
- Role-based access: `attendee` and `organizer`
- Organizers create, update and delete their own events
- Public event listing with case-insensitive search
- Ticket booking with seat validation, automatic price calculation and transactions
- Booking history and booking cancellation (seats are returned)
- Centralized error handling with a custom `AppError` class
- Zod request validation

## 🛠️ Tech Stack

Node.js 22 · Express 5 · TypeScript (strict) · PostgreSQL (`pg` Pool, no ORM) · bcrypt · jsonwebtoken · Zod

## 📂 Folder Structure

```text
src/
├── app.ts
├── server.ts
├── config/          # env, db pool, table creation
├── middleware/      # auth, validation, error handler
├── types/           # req.user type extension
├── utils/           # AppError, sendResponse, parseId
└── modules/
    ├── auth/        # route, controller, service, validation
    ├── event/
    └── booking/
```

## 🚀 Setup (Local)

```bash
git clone https://github.com/YOUR-USERNAME/eventhive-api.git
cd eventhive-api
npm install
cp .env.example .env     # then fill the values
npm run dev
```

Tables are created automatically when the server starts.

### Environment Variables (`.env.example`)

```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DBNAME?sslmode=require
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
PORT=5000
```

### Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start in development mode (watch) |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the compiled server |

## 🔐 Authentication

Send the token in the `Authorization` header as either `Bearer <token>` or just `<token>`.

## 🌐 API Endpoints

Base URL: `/api/v1`

| # | Method | Endpoint | Access | Description |
| :- | :--- | :--- | :--- | :--- |
| 1 | POST | `/auth/signup` | Public | Register a user |
| 2 | POST | `/auth/login` | Public | Login and get a JWT |
| 3 | POST | `/events` | Organizer | Create an event |
| 4 | GET | `/events?search=` | Public | List / search events |
| 5 | GET | `/events/:id` | Public | Get one event with organizer |
| 6 | PATCH | `/events/:id` | Owner organizer | Update an event |
| 7 | DELETE | `/events/:id` | Owner organizer | Delete an event |
| 8 | POST | `/bookings` | Attendee / Organizer | Book tickets |
| 9 | GET | `/bookings` | Authenticated | My bookings |
| 10 | PATCH | `/bookings/:id/cancel` | Booking owner | Cancel a booking |

### Example: Signup

`POST /api/v1/auth/signup`

```json
{ "name": "Sarah Connor", "email": "sarah@eventhive.com", "password": "securePassword123", "role": "organizer" }
```

### Example: Create Event

`POST /api/v1/events` (organizer token)

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}
```

### Example: Book Tickets

`POST /api/v1/bookings`

```json
{ "event_id": 1, "tickets_booked": 2 }
```

### Response Format

```json
{ "success": true, "message": "Operation description", "data": {} }
```

```json
{ "success": false, "message": "Validation Error", "errors": [{ "field": "tickets_booked", "message": "Must be at least 1" }] }
```

### Status Codes

`200` OK · `201` Created · `400` Bad Request · `401` Unauthorized · `403` Forbidden · `404` Not Found · `409` Conflict · `500` Server Error
