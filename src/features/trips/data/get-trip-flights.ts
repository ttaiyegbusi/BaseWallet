import {
  getCheapestDays,
  getDateOffers,
} from "@/features/flights/data/get-offers";
import { farePrice } from "@/features/flights/journey";
import { departDateOf } from "@/features/flights/search";
import { addDays } from "@/features/flights/time";
import type { FlightSearch, Offer } from "@/features/flights/types";
import { datesThere, freeSlots } from "../plan";

/** Days that would be spent only on flying, at either end. */
function emptyDays(offer: Offer): number {
  const dates = datesThere(offer);
  return [dates[0], dates.at(-1)!].filter(
    (date) => freeSlots(offer, date).length === 0,
  ).length;
}

/**
 * The flights for a trip that gives this many days in the city, unless the
 * search already says when to fly back. The flight out has a day or a month. Prefers flights that leave some
 * of the first and last day free, then the cheapest.
 */
export async function getTripFlights(
  search: FlightSearch,
  days: number,
): Promise<Offer | null> {
  const picked = await getCheapestDays(search);
  if (!picked) return null;
  const [out, back] = picked.flights;

  // Some flights land the next day, so the way back moves with them.
  const dates = back
    ? [back.date]
    : [days - 1, days, days + 1].map((later) => addDays(out.date, later));
  const searches = dates.map((date) => ({
    ...picked,
    flights: [out, { from: out.to, to: out.from, date }],
  }));
  const found = await Promise.all(searches.map(getDateOffers));
  const offers = found
    .flatMap((dates) =>
      dates.filter((date) => departDateOf(date.search) === out.date),
    )
    .flatMap((date) => date.offers)
    .filter((offer) => back || datesThere(offer).length === days);

  return (
    offers.toSorted(
      (a, b) => emptyDays(a) - emptyDays(b) || farePrice(a) - farePrice(b),
    )[0] ?? null
  );
}
