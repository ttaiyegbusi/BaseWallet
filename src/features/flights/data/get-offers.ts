import { io } from "next/cache";
import { firstLeg } from "../journey";
import { AIRPORTS } from "../places";
import { departDateOf, readReference } from "../search";
import { localNow } from "../time";
import type { DateOffers, FlightSearch, Offer } from "../types";
import { sampleDateOffers, sampleOffers } from "./sample-offers";

/**
 * The only place that knows where flights come from. To use real airline data,
 * replace the bodies of these functions and keep the return types.
 */
export async function getDateOffers(
  search: FlightSearch,
): Promise<DateOffers[]> {
  // The time has to be read for each visit, not once when the app is built.
  await io();
  const now = localNow(AIRPORTS[search.flights[0].from].timeZone);
  return (
    sampleDateOffers(search)
      .map((date) => ({
        ...date,
        // Flights that have already left can't be booked.
        offers: date.offers.filter(
          (offer) => firstLeg(offer.journeys[0]).departs > now,
        ),
      }))
      // The date searched for stays, so the page can say it has no flights.
      .filter(
        (date) =>
          date.offers.length > 0 ||
          departDateOf(date.search) === departDateOf(search),
      )
  );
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
