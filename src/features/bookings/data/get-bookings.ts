import type { Booking, BookingFees } from "../types";
import { sampleBookings } from "./sample-bookings";
import { sampleFees } from "./sample-fees";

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

/** Every booking costs the same to change until airlines send their own. */
export async function getBookingFees(): Promise<BookingFees> {
  return sampleFees;
}
