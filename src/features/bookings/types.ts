import type { AirlineId, Journey, Offer } from "@/features/flights/types";

export type BookingStatus =
  | "on-time"
  | "awaiting-payment"
  | "schedule-changed"
  | "completed"
  | "cancelled"
  | "refunded";

export type BookingTab = "upcoming" | "past" | "cancelled";

/** One flight the user has booked, in one direction. */
export interface Booking extends Pick<Offer, "cabinBagKg" | "checkedBag"> {
  reference: string;
  airline: AirlineId;
  aircraft: string;
  status: BookingStatus;
  journey: Journey;
  adults: number;
  /** Null until the airport announces it. */
  gate: string | null;
  /** Local time at the airport the user leaves from. */
  boards: string;
}
