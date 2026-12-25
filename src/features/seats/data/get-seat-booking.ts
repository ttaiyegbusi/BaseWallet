import { sampleBooking } from "./sample-booking";
import type { SeatBooking } from "../types";

/**
 * The only place that knows where bookings come from. To use real airline data,
 * replace the body of this function and keep the return type.
 */
export async function getSeatBooking(
  reference: string,
): Promise<SeatBooking | null> {
  return reference.toUpperCase() === sampleBooking.reference
    ? sampleBooking
    : null;
}
