import { firstLeg, lastLeg } from "@/features/flights/journey";
import { AIRLINE_NAMES, AIRPORTS } from "@/features/flights/places";
import type { AirlineId, Journey } from "@/features/flights/types";
import { type FlightSeats, totalFee } from "@/features/seats/rules";
import type { SeatBooking } from "@/features/seats/types";
import type { Booking, BookingStatus, BookingTab } from "./types";

export const TABS: Record<BookingTab, string> = {
  upcoming: "Upcoming",
  past: "Past",
  cancelled: "Cancelled",
};

export const STATUSES: Record<
  BookingStatus,
  { name: string; tab: BookingTab; tone: "good" | "warn" | "bad" | "neutral" }
> = {
  "on-time": { name: "On time", tab: "upcoming", tone: "good" },
  "awaiting-payment": {
    name: "Awaiting Payment",
    tab: "upcoming",
    tone: "warn",
  },
  "schedule-changed": {
    name: "Schedule Changed",
    tab: "upcoming",
    tone: "bad",
  },
  completed: { name: "Completed", tab: "past", tone: "neutral" },
  cancelled: { name: "Cancelled", tab: "cancelled", tone: "bad" },
  refunded: { name: "Refunded", tab: "cancelled", tone: "neutral" },
};

/** Upcoming flights start with the next one, the others with the latest. */
export function bookingsInTab(bookings: Booking[], tab: BookingTab): Booking[] {
  const direction = tab === "upcoming" ? 1 : -1;
  const departs = (booking: Booking) => firstLeg(booking.journey).departs;
  return bookings
    .filter((booking) => STATUSES[booking.status].tab === tab)
    .sort((a, b) => direction * departs(a).localeCompare(departs(b)));
}

/** "Lagos to London" */
export function bookingTitle({ journey }: Booking): string {
  const from = AIRPORTS[firstLeg(journey).from].city;
  return `${from} to ${AIRPORTS[lastLeg(journey).to].city}`;
}

/** An empty list leaves everything in. */
export interface BookingFilters {
  statuses: BookingStatus[];
  airlines: AirlineId[];
}

export const NO_BOOKING_FILTERS: BookingFilters = {
  statuses: [],
  airlines: [],
};

export function matchesFilters(
  booking: Booking,
  { statuses, airlines }: BookingFilters,
): boolean {
  return (
    (statuses.length === 0 || statuses.includes(booking.status)) &&
    (airlines.length === 0 || airlines.includes(booking.airline))
  );
}

/** Finds bookings that have every word typed, in any order. */
export function matchesSearch(booking: Booking, search: string): boolean {
  const start = firstLeg(booking.journey);
  const end = lastLeg(booking.journey);
  const text = [
    bookingTitle(booking),
    AIRLINE_NAMES[booking.airline],
    AIRPORTS[start.from].name,
    AIRPORTS[end.to].name,
    start.from,
    end.to,
    start.flightNumber,
    booking.reference,
  ]
    .join(" ")
    .toLowerCase();
  return search
    .toLowerCase()
    .split(/\s+/)
    .every((word) => text.includes(word));
}

export const bookingHref = ({ reference }: Booking): string =>
  `/bookings/${reference}`;

/** Only upcoming flights can still be changed. */
export const isUpcoming = ({ status }: Booking): boolean =>
  STATUSES[status].tab === "upcoming";

/** The way out, then the way back if there is one. */
export function bookingJourneys(booking: Booking): Journey[] {
  return booking.returnJourney
    ? [booking.journey, booking.returnJourney]
    : [booking.journey];
}

/** Passengers who still need a seat on at least one flight. */
export function countWithoutSeat(seats: FlightSeats[]): number {
  return seats[0].filter((_, index) => seats.some((flight) => !flight[index]))
    .length;
}

/** What newly chosen seats cost on top of the seats already held. */
export function newSeatFee(
  seatBooking: SeatBooking,
  held: FlightSeats[],
  chosen: FlightSeats[],
): number {
  return Math.max(
    0,
    totalFee(seatBooking, chosen) - totalFee(seatBooking, held),
  );
}
