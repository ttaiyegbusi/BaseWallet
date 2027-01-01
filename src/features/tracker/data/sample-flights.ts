import { STATUSES } from "@/features/bookings/bookings";
import type { Booking } from "@/features/bookings/types";
import { sampleOffers } from "@/features/flights/data/sample-offers";
import { landingTime } from "@/features/flights/journey";
import { kmBetween } from "@/features/flights/map";
import { AIRPORTS } from "@/features/flights/places";
import { readSearch } from "@/features/flights/search";
import { toInstant } from "@/features/flights/time";
import type { AirportCode, FlightSearch, Leg } from "@/features/flights/types";
import type { TrackedFlight } from "../types";

/** Any day does, as the same planes fly every day. */
const ANY_DATE = "2027-01-01";
const LONG_MINUTES = 200;
const LONG_PLANES = ["Airbus A330-900", "Boeing 787-9", "Airbus A350-900"];
const SHORT_PLANES = ["Airbus A320neo", "Boeing 737-800"];
/** Most flights are on time. */
const DELAYS = [0, 0, 0, 0, 0, 0, 0, 15, 25, 50];
/** One flight in this many doesn't go. */
const CANCELLED_ONE_IN = 31;
const SCHEDULE_CHANGE_MINUTES = 35;

export const flightId = (leg: Leg): string =>
  `${leg.flightNumber}-${leg.from}-${leg.to}-${leg.departs.slice(0, 10)}`;

const searchFor = (
  from: string,
  to: string,
  date: string,
): FlightSearch | null =>
  readSearch(`${from}-${to}-${date}_economy_1-0-0_0`.toLowerCase());

function onDate(leg: Leg, date: string): Leg {
  const departs = `${date}T${leg.departs.slice(11)}`;
  const arrives = landingTime(departs, leg.minutes, leg.from, leg.to);
  return { ...leg, departs, arrives };
}

/** Leaves out a second plane with the same number between the same airports. */
function withoutRepeats(legs: Leg[]): Leg[] {
  const byName = new Map<string, Leg>();
  for (const leg of legs) {
    const name = `${leg.flightNumber}-${leg.from}-${leg.to}`;
    if (!byName.has(name)) byName.set(name, leg);
  }
  return [...byName.values()];
}

const legsOf = (booking: Booking): Leg[] => [
  ...booking.journey.legs,
  ...(booking.returnJourney?.legs ?? []),
];

const offeredLegs = (search: FlightSearch | null): Leg[][] =>
  search ? sampleOffers(search).map(({ journeys }) => journeys[0].legs) : [];

/** Flights in the bookings, and between Lagos and London. */
export const timetable = (bookings: Booking[]): Leg[] =>
  withoutRepeats([
    ...bookings.flatMap(legsOf),
    ...offeredLegs(searchFor("LOS", "LHR", ANY_DATE)).flat(),
    ...offeredLegs(searchFor("LHR", "LOS", ANY_DATE)).flat(),
  ]);

/** Every direct flight between two airports. */
export function directFlights(
  bookings: Booking[],
  from: AirportCode,
  to: AirportCode,
): Leg[] {
  return withoutRepeats([
    ...timetable(bookings).filter((leg) => leg.from === from && leg.to === to),
    ...offeredLegs(searchFor(from, to, ANY_DATE))
      .filter((legs) => legs.length === 1)
      .flat(),
  ]);
}

/** The same number for the same text, so a flight never changes its story. */
function numberFor(text: string): number {
  let hash = 2_166_136_261;
  for (const letter of text) {
    hash = Math.imul(hash ^ letter.charCodeAt(0), 16_777_619);
  }
  return (hash ^ (hash >>> 15)) >>> 0;
}
const pick = <Item>(items: Item[], text: string): Item =>
  items[numberFor(text) % items.length];
const gateFor = (text: string): string =>
  `${"ABCDE"[numberFor(text) % 5]}${(numberFor(`${text} number`) % 28) + 1}`;

/** The flight on one day, with a made-up but steady story. */
export function trackedFlight(
  template: Leg,
  date: string,
  bookings: Booking[],
): TrackedFlight {
  const leg = onDate(template, date);
  const id = flightId(leg);
  const booking = bookings.find(
    (booking) =>
      booking.payment.status === "paid" &&
      STATUSES[booking.status].tab !== "cancelled" &&
      legsOf(booking).some((booked) => flightId(booked) === id),
  );
  // What the booking page says about the user's own flights has to be true here.
  const delayMinutes = booking
    ? booking.status === "schedule-changed"
      ? SCHEDULE_CHANGE_MINUTES
      : 0
    : pick(DELAYS, id);
  return {
    id,
    leg,
    departsAt: toInstant(leg.departs, AIRPORTS[leg.from].timeZone),
    arrivesAt: toInstant(leg.arrives, AIRPORTS[leg.to].timeZone),
    delayMinutes,
    isCancelled: !booking && numberFor(`${id} goes`) % CANCELLED_ONE_IN === 0,
    aircraft:
      booking?.aircraft ??
      pick(leg.minutes > LONG_MINUTES ? LONG_PLANES : SHORT_PLANES, id),
    departureGate: booking?.gate ?? gateFor(`${id} out`),
    arrivalGate: gateFor(`${id} in`),
    belt: String((numberFor(`${id} bags`) % 9) + 1),
    km: kmBetween(leg.from, leg.to),
    bookingReference: booking?.reference ?? null,
  };
}

/** Reads an id such as VS412-LOS-LHR-2027-01-01. Null when it can't be one. */
export function readFlightId(
  id: string,
): { number: string; from: AirportCode; to: AirportCode; date: string } | null {
  const parts = /^(\w+)-(\w{3})-(\w{3})-(\d{4}-\d{2}-\d{2})$/.exec(id);
  const flight =
    parts && searchFor(parts[2], parts[3], parts[4])?.flights.at(0);
  return flight ? { number: parts[1].toUpperCase(), ...flight } : null;
}
