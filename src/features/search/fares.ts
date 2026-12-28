import { CABIN_NAMES } from "@/features/flights/components/journey-timeline";
import { DAYS_ON_SALE, writeSearch } from "@/features/flights/search";
import { addDays } from "@/features/flights/time";
import type { DayFares, SearchedFlight } from "@/features/flights/types";
import { type FlightRow, ONE_ADULT, type SearchForm } from "./form";

export interface FareRequest {
  href: string;
  /** What each fare pays for. */
  covers: string;
}

/**
 * Where to get the fares for a calendar, or null before the route is known.
 * `flight` is 0 for a departure and 1 for a return.
 */
export function fareRequest(
  form: SearchForm,
  row: FlightRow,
  flight: 0 | 1,
  today: string,
): FareRequest | null {
  const { from, to } = row;
  if (!from || !to) return null;
  const cabin = form.cabin ?? "economy";

  // The date being chosen can be any day here. The answer has every day.
  const flights: SearchedFlight[] = [
    { from, to, date: (flight === 1 && row.date) || today },
  ];
  if (form.trip === "return") {
    const last = addDays(today, DAYS_ON_SALE);
    const date = (flight === 0 && form.returnDate) || last;
    flights.push({ from: to, to: from, date });
  }
  const search = { flights, cabin, group: ONE_ADULT, checkedBags: 0 };
  const kind = {
    "one-way": "one-way fare",
    return: "round-trip fare",
    "multi-city": "fare for this flight alone",
  }[form.trip];
  return {
    href: `/api/fares?q=${writeSearch(search)}&flight=${flight}`,
    covers: `Lowest ${kind} per traveller, ${CABIN_NAMES[cabin]}`,
  };
}

/** A fare has to be this close to the cheapest or dearest to stand out. */
const CLOSE = 0.1;

/**
 * Says which fares are among the lowest or highest on sale. A fare that most
 * days have is neither.
 */
export function fareLevels(fares: DayFares) {
  const all = Object.values(fares).toSorted((a, b) => a - b);
  const lowest = all[0];
  const usual = all[Math.floor(all.length / 2)];
  const highest = all[all.length - 1];
  const margin = (highest - lowest) * CLOSE;
  return (fare: number): "low" | "high" | null => {
    if (fare < usual && fare <= lowest + margin) return "low";
    return fare > usual && fare >= highest - margin ? "high" : null;
  };
}
