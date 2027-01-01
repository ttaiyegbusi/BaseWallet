import type { NextRequest } from "next/server";
import { AIRPORTS } from "@/features/flights/places";
import type { AirportCode } from "@/features/flights/types";
import { findByNumber, findByRoute } from "@/features/tracker/data/get-flights";
import type { Day } from "@/features/tracker/types";

const DAYS: Record<string, Day> = { "-1": -1, "0": 0, "1": 1 };

const isAirport = (code: string | null): code is AirportCode =>
  code !== null && Object.hasOwn(AIRPORTS, code);

/** Flights on a day, by `number` or by `from` and `to`. */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const day = DAYS[params.get("day") ?? "0"];
  const number = params.get("number");
  const from = params.get("from");
  const to = params.get("to");
  if (day !== undefined && number !== null) {
    return Response.json(await findByNumber(number, day));
  }
  if (day !== undefined && isAirport(from) && isAirport(to) && from !== to) {
    return Response.json(await findByRoute(from, to, day));
  }
  return Response.json({ error: "Search not understood" }, { status: 400 });
}
