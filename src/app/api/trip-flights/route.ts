import type { NextRequest } from "next/server";
import { readFlexibleSearch, tripType } from "@/features/flights/search";
import { getTripFlights } from "@/features/trips/data/get-trip-flights";
import { MAX_DAYS, MIN_DAYS } from "@/features/trips/read-message";

/**
 * The flights for a trip: `q` is the flight out, and the flight back if
 * its day is known. `days` is the time there.
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const search = readFlexibleSearch(params.get("q") ?? "");
  const days = Number(params.get("days"));
  const isAllowed =
    search !== null &&
    (search.flights.length === 1 || tripType(search) === "return") &&
    Number.isInteger(days) &&
    days >= MIN_DAYS &&
    days <= MAX_DAYS;
  if (!isAllowed) {
    return Response.json({ error: "Trip not understood" }, { status: 400 });
  }
  return Response.json(await getTripFlights(search, days));
}
