import { getOffer } from "@/features/flights/data/get-offers";
import type { SeatBooking } from "../types";
import { buildSampleBooking } from "./sample-booking";

/**
 * The only place that knows where seat maps come from. To use real airline
 * data, replace the body of this function and keep the return type.
 */
export async function getSeatBooking(
  reference: string,
): Promise<SeatBooking | null> {
  const offer = await getOffer(reference);
  return offer && buildSampleBooking(offer);
}
