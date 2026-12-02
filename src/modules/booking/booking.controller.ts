import type { Request, Response } from "express";
import { parseId } from "../../utils/parseId";
import { sendResponse } from "../../utils/sendResponse";
import { bookingService } from "./booking.service";

const createBooking = async (req: Request, res: Response): Promise<void> => {
  const booking = await bookingService.createBooking(req.body, req.user!.id);
  sendResponse(res, 201, "Tickets booked successfully", booking);
};

const getMyBookings = async (req: Request, res: Response): Promise<void> => {
  const bookings = await bookingService.getMyBookings(req.user!.id);
  sendResponse(res, 200, "Bookings retrieved successfully", bookings);
};

const cancelBooking = async (req: Request, res: Response): Promise<void> => {
  const id = parseId(req.params.id as string);
  const booking = await bookingService.cancelBooking(id, req.user!.id);
  sendResponse(res, 200, "Booking cancelled successfully", booking);
};

export const bookingController = { createBooking, getMyBookings, cancelBooking };
