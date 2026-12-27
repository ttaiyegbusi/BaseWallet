import { getOffer } from "@/features/flights/data/get-offers";
import type { Journey } from "@/features/flights/types";
import type { Passenger, SeatBooking } from "../types";
import { buildSampleBooking, buildSampleSeats } from "./sample-booking";

/**
 * The only place that knows where seat maps come from. To use real airline
 * data, replace the bodies of these functions and keep the return types.
 */
export async function getSeatBooking(
  reference: string,
): Promise<SeatBooking | null> {
  const offer = await getOffer(reference);
  return offer && buildSampleBooking(offer);
}

/** Seat maps for flights that are already booked. */
export async function getBookedSeats(
  reference: string,
  journeys: Journey[],
  passengers: Passenger[],
): Promise<SeatBooking> {
  return buildSampleSeats(reference, journeys, passengers);
}
