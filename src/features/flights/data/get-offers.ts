import type { DateOffers, Offer } from "../types";
import { sampleDateOffers } from "./sample-offers";

/**
 * The only place that knows where flights come from. To use real airline data,
 * replace the bodies of these functions and keep the return types.
 */
export async function getDateOffers(): Promise<DateOffers[]> {
  return sampleDateOffers;
}

export async function getOffer(reference: string): Promise<Offer | null> {
  return (
    sampleDateOffers
      .flatMap((date) => date.offers)
      .find((offer) => offer.reference === reference.toLowerCase()) ?? null
  );
}
