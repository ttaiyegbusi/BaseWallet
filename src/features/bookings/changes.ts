import { totalFee } from "@/features/seats/rules";
import type { SeatBooking } from "@/features/seats/types";
import { bookingJourneys } from "./bookings";
import type { Booking, BookingFees } from "./types";

/** What the user has changed on a booking since it was loaded. */
export interface BookingChanges {
  /** Bags added for each passenger, in booking order. */
  extraBags: number[];
  /** Paid already, or added to the amount due on an unpaid booking. */
  bagFee: number;
  /** The name asked for, by passenger id. */
  nameRequests: Record<string, string>;
  /** Null until the booking is cancelled. */
  refund: number | null;
}

export const MAX_EXTRA_BAGS = 3;

export const noChanges = (booking: Booking): BookingChanges => ({
  extraBags: booking.passengers.map(() => 0),
  bagFee: 0,
  nameRequests: {},
  refund: null,
});

export function withChanges(
  booking: Booking,
  changes: BookingChanges | undefined,
): Booking {
  const isCancelled = changes !== undefined && changes.refund !== null;
  return isCancelled ? { ...booking, status: "cancelled" } : booking;
}

export const countBags = (bags: number[]): number =>
  bags.reduce((total, count) => total + count, 0);

/** Each extra bag is paid for on every flight. */
export function bagPrices(
  booking: Booking,
  fees: BookingFees,
  bagCount: number,
): BookingFees["extraBag"] {
  const pieces = bagCount * bookingJourneys(booking).length;
  return {
    online: pieces * fees.extraBag.online,
    airport: pieces * fees.extraBag.airport,
  };
}

export interface Refund {
  paid: number;
  cancellationFee: number;
  seatFee: number;
  bagFee: number;
  refund: number;
}

/** What the user gets back, or null when they haven't paid yet. */
export function refundFor(
  booking: Booking,
  fees: BookingFees,
  seatBooking: SeatBooking,
  bagFee: number,
): Refund | null {
  if (booking.payment.status !== "paid") return null;
  const paid = booking.payment.amount + bagFee;
  // Only seats that came with the booking have been paid for.
  const seatFee = totalFee(seatBooking, booking.seats);
  // The airline can't keep more than what was paid.
  const cancellationFee = Math.min(
    fees.cancellation *
      booking.passengers.length *
      bookingJourneys(booking).length,
    Math.max(0, paid - seatFee - bagFee),
  );
  return {
    paid,
    cancellationFee,
    seatFee,
    bagFee,
    refund: Math.max(0, paid - cancellationFee - seatFee - bagFee),
  };
}
