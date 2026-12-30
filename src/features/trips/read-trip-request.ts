import { readFlexibleSearch, tripType } from "@/features/flights/search";
import type { FlightSearch } from "@/features/flights/types";
import { MAX_DAYS, MIN_DAYS } from "./read-message";

/**
 * Reads what the trip pages ask the flights API: `q` is the flight out, and the
 * flight back if its day is known. `days` is the time there.
 */
export function readTripRequest(
  params: URLSearchParams,
): { search: FlightSearch; days: number } | null {
  const search = readFlexibleSearch(params.get("q") ?? "");
  const days = Number(params.get("days"));
  const isAllowed =
    search !== null &&
    (search.flights.length === 1 || tripType(search) === "return") &&
    Number.isInteger(days) &&
    days >= MIN_DAYS &&
    days <= MAX_DAYS;
  return isAllowed ? { search, days } : null;
}
