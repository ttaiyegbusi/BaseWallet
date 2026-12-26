import type { Booking } from "../types";
import { sampleBookings } from "./sample-bookings";

/**
 * The only place that knows where the user's bookings come from. To use real
 * bookings, replace the body of this function and keep the return type.
 */
export async function getBookings(): Promise<Booking[]> {
  return sampleBookings;
}
