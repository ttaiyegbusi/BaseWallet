import type { NextRequest } from "next/server";
import { getDayFares } from "@/features/flights/data/get-offers";
import { readFlexibleSearch } from "@/features/flights/search";

/** The lowest fare on each day, for one flight (counted from 0) in a search. */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const search = readFlexibleSearch(params.get("q") ?? "");
  const index = Number(params.get("flight"));
  if (!search?.flights[index]) {
    return Response.json({ error: "Search not understood" }, { status: 400 });
  }
  return Response.json(await getDayFares(search, index));
}
