import { Router } from "express";
import { auth, authorize } from "../../middleware/auth.middleware";
import { validateBody } from "../../middleware/validate.middleware";
import { bookingController } from "./booking.controller";
import { createBookingSchema } from "./booking.validation";

const router = Router();

router.post(
  "/",
  auth,
  authorize("attendee", "organizer"),
  validateBody(createBookingSchema),
  bookingController.createBooking
);
router.get("/", auth, bookingController.getMyBookings);
router.patch("/:id/cancel", auth, bookingController.cancelBooking);

export const bookingRoutes = router;
