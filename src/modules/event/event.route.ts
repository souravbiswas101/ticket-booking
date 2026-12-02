import { Router } from "express";
import { auth, authorize } from "../../middleware/auth.middleware";
import { validateBody } from "../../middleware/validate.middleware";
import { eventController } from "./event.controller";
import { createEventSchema, updateEventSchema } from "./event.validation";

const router = Router();

// Public
router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getEventById);

// Organizer only
router.post(
  "/",
  auth,
  authorize("organizer"),
  validateBody(createEventSchema),
  eventController.createEvent
);
router.patch(
  "/:id",
  auth,
  authorize("organizer"),
  validateBody(updateEventSchema),
  eventController.updateEvent
);
router.delete("/:id", auth, authorize("organizer"), eventController.deleteEvent);

export const eventRoutes = router;
