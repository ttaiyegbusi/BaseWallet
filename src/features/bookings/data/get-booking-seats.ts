import { firstLeg } from "@/features/flights/journey";
import { getBookedSeats } from "@/features/seats/data/get-seat-booking";
import type { SeatBooking } from "@/features/seats/types";
import { toPassenger } from "@/features/travellers/format";
import { bookingJourneys } from "../bookings";
import type { Booking } from "../types";

/** The seat maps and seat prices for a booking's own flights and people. */
export function getBookingSeats(booking: Booking): Promise<SeatBooking> {
  const departDate = firstLeg(booking.journey).departs.slice(0, 10);
  return getBookedSeats(
    booking.reference,
    bookingJourneys(booking),
    booking.passengers.map((passenger, index) =>
      toPassenger(passenger, index, departDate),
    ),
  );
}
