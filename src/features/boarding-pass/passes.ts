import {
  airlineName,
  firstLeg,
  journeyMinutes,
  lastLeg,
  stopsLabel,
} from "@/features/flights/journey";
import { AIRPORTS } from "@/features/flights/places";
import {
  addMinutes,
  formatDate,
  formatDuration,
  formatTime,
} from "@/features/flights/time";
import type { AirlineId, Cabin, Offer } from "@/features/flights/types";
import type { FlightSeats } from "@/features/seats/rules";
import type { Passenger } from "@/features/seats/types";

const BOARDING_MINUTES = 45;

/** What the sky looks like when the plane leaves. */
export type Sky = "dawn" | "day" | "dusk" | "night";

/** For a local time such as "2026-11-13T23:00". */
export function skyAt(local: string): Sky {
  const hour = Number(local.slice(11, 13));
  if (hour >= 5 && hour < 8) return "dawn";
  if (hour >= 8 && hour < 17) return "day";
  return hour >= 17 && hour < 20 ? "dusk" : "night";
}

interface PassEnd {
  code: string;
  city: string;
  time: string;
  date: string;
}

/** What is printed on the pass of one traveller for one flight. */
export interface BoardingPass {
  id: string;
  airline: AirlineId;
  airlineName: string;
  flightNumber: string;
  cabin: Cabin;
  sky: Sky;
  from: PassEnd;
  to: PassEnd;
  duration: string;
  stops: string;
  traveller: string;
  boards: string;
  terminal: string;
  /** Null when no seat was chosen. */
  seat: string | null;
  /** Six letters and numbers, the same for everyone in the booking. */
  bookingCode: string;
  bags: string;
  /** The traveller's place in the booking, for example "003". */
  sequence: string;
}

/** A number that is always the same for the same text. */
export function hashText(text: string): number {
  let hash = 2166136261;
  for (const letter of text) {
    hash = Math.imul(hash ^ letter.charCodeAt(0), 16777619);
  }
  return hash >>> 0;
}

/** Numbers from 0 up to 1 that look random, always the same for one seed. */
export function seededNumbers(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
}

// Without the ones that are easily mixed up, such as 0 and O.
const CODE_LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Placeholder: the airline gives out the real one. */
export function bookingCode(reference: string): string {
  const next = seededNumbers(hashText(reference));
  return Array.from(
    { length: 6 },
    () => CODE_LETTERS[Math.floor(next() * CODE_LETTERS.length)],
  ).join("");
}

/** The passes for each flight, with one for every traveller in it. */
export function buildPasses(
  offer: Offer,
  passengers: Passenger[],
  seats: FlightSeats[],
): BoardingPass[][] {
  const code = bookingCode(offer.reference);
  return offer.journeys.map((journey, flightIndex) => {
    const start = firstLeg(journey);
    const end = lastLeg(journey);
    return passengers.map((passenger, index) => ({
      id: `${flightIndex}-${passenger.id}`,
      airline: offer.airline,
      airlineName: airlineName(offer),
      flightNumber: start.flightNumber,
      cabin: offer.cabin,
      sky: skyAt(start.departs),
      from: {
        code: start.from,
        city: AIRPORTS[start.from].city,
        time: formatTime(start.departs),
        date: formatDate(start.departs),
      },
      to: {
        code: end.to,
        city: AIRPORTS[end.to].city,
        time: formatTime(end.arrives),
        date: formatDate(end.arrives),
      },
      duration: formatDuration(journeyMinutes(journey)),
      stops: stopsLabel(journey),
      traveller: passenger.fullName,
      boards: formatTime(addMinutes(start.departs, -BOARDING_MINUTES)),
      terminal: start.fromTerminal,
      seat: seats[flightIndex]?.[index] ?? null,
      bookingCode: code,
      bags: offer.checkedBag
        ? `${offer.checkedBag.count} × ${offer.checkedBag.kg}kg`
        : "Cabin only",
      sequence: String(index + 1).padStart(3, "0"),
    }));
  });
}

/** Where the trip goes: the far end of a return trip, or else the last stop. */
export function tripTitle(passes: BoardingPass[][]): string {
  const ends = passes.map(([pass]) => pass);
  const start = ends[0].from;
  const last = ends[ends.length - 1].to;
  if (last.code !== start.code) return `You're going to ${last.city}`;
  // A round trip with several stops has no single place to name.
  return ends.length === 2
    ? `You're going to ${ends[0].to.city}`
    : "You're going places";
}

/** The airports on the way, with both where the next flight leaves elsewhere. */
export function routeStops(passes: BoardingPass[]): string[] {
  return [
    passes[0].from.code,
    ...passes.map(({ to }, index) => {
      const next = passes[index + 1]?.from.code ?? to.code;
      return next === to.code ? to.code : `${to.code}/${next}`;
    }),
  ];
}

/** First names, or whole names where two people share one. */
export function shortNames(names: string[]): string[] {
  const first = names.map((name) => name.split(" ")[0]);
  return names.map((name, index) =>
    first.filter((other) => other === first[index]).length > 1
      ? name
      : first[index],
  );
}
