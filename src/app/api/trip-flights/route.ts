import type { NextRequest } from "next/server";
import { getTripFlights } from "@/features/trips/data/get-trip-flights";
import { readTripRequest } from "@/features/trips/read-trip-request";

/** The best flights for a trip. */
export async function GET(request: NextRequest) {
  const trip = readTripRequest(request.nextUrl.searchParams);
  if (!trip) {
    return Response.json({ error: "Trip not understood" }, { status: 400 });
  }
  return Response.json(await getTripFlights(trip.search, trip.days));
}
