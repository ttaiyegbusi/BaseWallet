import type {
  AirlineId,
  Cabin,
  Journey,
  Offer,
} from "@/features/flights/types";
import type { FlightSeats } from "@/features/seats/rules";
import type { Traveller } from "@/features/travellers/types";

export type BookingStatus =
  | "on-time"
  | "awaiting-payment"
  | "schedule-changed"
  | "completed"
  | "cancelled"
  | "refunded";

export type BookingTab = "upcoming" | "past" | "cancelled";

export type BookedPassenger = Pick<
  Traveller,
  "id" | "type" | "fullName" | "gender" | "birthDate"
>;

/** Amounts are in naira, for everyone in the booking. */
export type Payment =
  | {
      status: "paid" | "refunded";
      amount: number;
      /** Where the money came from, or went back to. */
      account: string;
      date: string;
      transactionId: string;
    }
  | { status: "due"; amount: number; payBy: string };

/** Prices for changing a booking, in naira. */
export interface BookingFees {
  /** For one more checked bag on one flight. */
  extraBag: { online: number; airport: number };
  /** What the airline keeps for each passenger on each flight. */
  cancellation: number;
}

/** A flight the user has booked, with the flight back if there is one. */
export interface Booking extends Pick<Offer, "cabinBagKg" | "checkedBag"> {
  /** Used in the address of the booking's pages. */
  reference: string;
  airline: AirlineId;
  aircraft: string;
  status: BookingStatus;
  journey: Journey;
  returnJourney: Journey | null;
  cabin: Cabin;
  passengers: BookedPassenger[];
  /** Seats held on the way out, then on the way back. */
  seats: FlightSeats[];
  payment: Payment;
  /** Where the ticket is sent. */
  email: string;
  /** Null until the airport announces it. */
  gate: string | null;
  /** Local time at the airport the user leaves from. */
  boards: string;
}
