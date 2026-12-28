import { io } from "next/cache";
import { AIRPORTS } from "../places";
import { departDateOf, readReference } from "../search";
import { localNow } from "../time";
import type { DateOffers, DayFares, FlightSearch, Offer } from "../types";
import { bookable, faresByDay, pickCheapestDays } from "./cheapest-days";
import { sampleDateOffers, sampleOffers } from "./sample-offers";

/**
 * The only place that knows where flights come from. To use real airline data,
 * replace the bodies of these functions and keep the return types.
 */

/** The time has to be read for each visit, not once when the app is built. */
async function nowAtDeparture({ flights }: FlightSearch): Promise<string> {
  await io();
  return localNow(AIRPORTS[flights[0].from].timeZone);
}

export async function getDateOffers(
  search: FlightSearch,
): Promise<DateOffers[]> {
  const now = await nowAtDeparture(search);
  return (
    sampleDateOffers(search)
      .map((date) => ({
        ...date,
        offers: bookable(date.offers, now),
      }))
      // The date searched for stays, so the page can say it has no flights.
      .filter(
        (date) =>
          date.offers.length > 0 ||
          departDateOf(date.search) === departDateOf(search),
      )
  );
}

/** The lowest fare for each day that one of the flights could leave on. */
export async function getDayFares(
  search: FlightSearch,
  index: number,
): Promise<DayFares> {
  const now = await nowAtDeparture(search);
  const onDays = pickCheapestDays(search, now);
  return onDays ? faresByDay(onDays, index, now) : {};
}

/** Puts the cheapest day in place of each whole month, if one is left. */
export async function getCheapestDays(
  search: FlightSearch,
): Promise<FlightSearch | null> {
  return pickCheapestDays(search, await nowAtDeparture(search));
}

export async function getOffer(reference: string): Promise<Offer | null> {
  const parts = readReference(reference);
  if (!parts) return null;
  return (
    sampleOffers(parts.search).find(
      (offer) => offer.airline === parts.airline,
    ) ?? null
  );
}
