import {
  getCheapestDays,
  getDateOffers,
} from "@/features/flights/data/get-offers";
import { farePrice } from "@/features/flights/journey";
import { departDateOf, shiftDates } from "@/features/flights/search";
import { addDays } from "@/features/flights/time";
import type { FlightDay } from "../flight-choices";
import { hasLongWait } from "../flight-choices";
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
 * All flights for a trip that gives this many days in the city, unless the
 * search already says when to fly back. Starts with the ones that leave some of
 * the first and last day free and have no long waits, then the cheapest.
 */
async function getTripOffers(
  search: FlightSearch,
  days: number,
): Promise<Offer[]> {
  const [out, back] = search.flights;

  // Some flights land the next day, so the way back moves with them.
  const dates = back
    ? [back.date]
    : [days - 1, days, days + 1].map((later) => addDays(out.date, later));
  const searches = dates.map((date) => ({
    ...search,
    flights: [out, { from: out.to, to: out.from, date }],
  }));
  const found = await Promise.all(searches.map(getDateOffers));
  const offers = found
    .flatMap((dates) =>
      dates.filter((date) => departDateOf(date.search) === out.date),
    )
    .flatMap((date) => date.offers)
    .filter((offer) => back || datesThere(offer).length === days);

  return offers.toSorted(
    (a, b) =>
      emptyDays(a) - emptyDays(b) ||
      Number(hasLongWait(a)) - Number(hasLongWait(b)) ||
      farePrice(a) - farePrice(b),
  );
}

/** The best flights for a trip. The flight out has a day or a month. */
export async function getTripFlights(
  search: FlightSearch,
  days: number,
): Promise<Offer | null> {
  const picked = await getCheapestDays(search);
  return picked && ((await getTripOffers(picked, days))[0] ?? null);
}

/** The same trip on the days around it. The whole trip moves along. */
export async function getFlightDays(
  search: FlightSearch,
  days: number,
): Promise<FlightDay[]> {
  return Promise.all(
    [-3, -2, -1, 0, 1, 2, 3].map(async (later) => {
      const moved = shiftDates(search, later);
      return {
        date: departDateOf(moved),
        offers: await getTripOffers(moved, days),
      };
    }),
  );
}
