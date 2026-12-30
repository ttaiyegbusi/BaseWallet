import type { NextRequest } from "next/server";
import { isMonth } from "@/features/flights/time";
import { getFlightDays } from "@/features/trips/data/get-trip-flights";
import { readTripRequest } from "@/features/trips/read-trip-request";

/** Every flight for a trip, on its own day and the days around it. */
export async function GET(request: NextRequest) {
  const trip = readTripRequest(request.nextUrl.searchParams);
  if (!trip || trip.search.flights.some(({ date }) => isMonth(date))) {
    return Response.json({ error: "Trip not understood" }, { status: 400 });
  }
  return Response.json(await getFlightDays(trip.search, trip.days));
}
