import { io } from "next/cache";
import { getBookings } from "@/features/bookings/data/get-bookings";
import { AIRLINE_NAMES, AIRPORTS } from "@/features/flights/places";
import { addDays, localNow } from "@/features/flights/time";
import type { AirportCode, Leg } from "@/features/flights/types";
import { progressAt } from "../progress";
import type { Day, TrackedFlight } from "../types";
import {
  directFlights,
  readFlightId,
  timetable,
  trackedFlight,
} from "./sample-flights";

/**
 * The only place that knows where live flights come from. To use a real flight
 * data provider, replace the bodies of these functions and keep the return
 * types.
 */

const MOST_FOUND = 8;

/** The time has to be read for each visit, not once when the app is built. */
export async function readNow(): Promise<number> {
  await io();
  return Date.now();
}

const isInAir = (flight: TrackedFlight, now: number): boolean =>
  progressAt(flight, now).phase === "flying";

const isOver = (flight: TrackedFlight, now: number): boolean =>
  ["arrived", "cancelled"].includes(progressAt(flight, now).phase);

/** Where the flight leaves from decides which day it is. */
function dateFor({ from }: Leg, day: Day): string {
  return addDays(localNow(AIRPORTS[from].timeZone).slice(0, 10), day);
}

/**
 * Flights on a day, in order. Today has last night's that are still flying, and
 * puts the ones that are over at the end.
 */
async function onDay(legs: Leg[], day: Day): Promise<TrackedFlight[]> {
  const now = await readNow();
  const bookings = await getBookings();
  const flightsOn = (on: Day) =>
    legs.map((leg) => trackedFlight(leg, dateFor(leg, on), bookings));
  return [
    ...(day === 0
      ? flightsOn(-1).filter((flight) => isInAir(flight, now))
      : []),
    ...flightsOn(day),
  ].sort(
    (a, b) =>
      Number(isOver(a, now)) - Number(isOver(b, now)) ||
      a.departsAt - b.departsAt,
  );
}

/** Finds flights by the start of their number, or the name of the airline. */
export async function findByNumber(
  typed: string,
  day: Day,
): Promise<TrackedFlight[]> {
  const words = typed.trim().toLowerCase();
  const number = words.replace(/[\s-]/g, "");
  if (number.length < 2) return [];
  const legs = timetable(await getBookings()).filter(
    ({ flightNumber, airline }) =>
      flightNumber.toLowerCase().startsWith(number) ||
      AIRLINE_NAMES[airline].toLowerCase().startsWith(words),
  );
  return (await onDay(legs, day)).slice(0, MOST_FOUND);
}

export async function findByRoute(
  from: AirportCode,
  to: AirportCode,
  day: Day,
): Promise<TrackedFlight[]> {
  const legs = directFlights(await getBookings(), from, to);
  return (await onDay(legs, day)).slice(0, MOST_FOUND);
}

export async function getTrackedFlight(
  id: string,
): Promise<TrackedFlight | null> {
  const asked = readFlightId(id);
  if (!asked) return null;
  const bookings = await getBookings();
  const leg = directFlights(bookings, asked.from, asked.to).find(
    ({ flightNumber }) => flightNumber === asked.number,
  );
  return leg ? trackedFlight(leg, asked.date, bookings) : null;
}

/** The flights furthest from both of their airports right now. */
export async function getFlightsInAir(count: number): Promise<TrackedFlight[]> {
  const now = await readNow();
  const fromMiddle = (flight: TrackedFlight) =>
    Math.abs(progressAt(flight, now).flown - 0.5);
  return (await onDay(timetable(await getBookings()), 0))
    .filter((flight) => isInAir(flight, now))
    .sort((a, b) => fromMiddle(a) - fromMiddle(b))
    .slice(0, count);
}

/** The next flight that the user has paid for, or is on. */
export async function getOwnFlight(): Promise<TrackedFlight | null> {
  const now = await readNow();
  const bookings = await getBookings();
  return (
    bookings
      .flatMap(({ journey, returnJourney }) => [
        ...journey.legs,
        ...(returnJourney?.legs ?? []),
      ])
      .map((leg) => trackedFlight(leg, leg.departs.slice(0, 10), bookings))
      .filter((flight) => flight.bookingReference && !isOver(flight, now))
      .sort((a, b) => a.departsAt - b.departsAt)
      .at(0) ?? null
  );
}
