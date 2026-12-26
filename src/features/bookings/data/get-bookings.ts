import type { Booking } from "../types";
import { sampleBookings } from "./sample-bookings";

/**
 * The only place that knows where the user's bookings come from. To use real
 * bookings, replace the bodies of these functions and keep the return types.
 */
export async function getBookings(): Promise<Booking[]> {
  return sampleBookings;
}

export async function getBooking(reference: string): Promise<Booking | null> {
  return (
    sampleBookings.find(
      (booking) => booking.reference === reference.toUpperCase(),
    ) ?? null
  );
}
