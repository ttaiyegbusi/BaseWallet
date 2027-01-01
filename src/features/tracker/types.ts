import type { Leg } from "@/features/flights/types";

/** Which day a flight leaves, counted from today at its airport. */
export type Day = -1 | 0 | 1;

/** One plane on one day, with what the airport and airline say about it. */
export interface TrackedFlight {
  /** Used in the address of the flight's page, such as VS412-LOS-LHR-2027-01-01. */
  id: string;
  /** With the times that were planned, local to each airport. */
  leg: Leg;
  /** The planned times as moments, in milliseconds. */
  departsAt: number;
  arrivesAt: number;
  delayMinutes: number;
  isCancelled: boolean;
  aircraft: string;
  departureGate: string;
  arrivalGate: string;
  /** Where the bags come out. */
  belt: string;
  km: number;
  /** Set when it is one of the user's own flights. */
  bookingReference: string | null;
}

export type Phase =
  | "cancelled"
  | "scheduled"
  | "boarding"
  | "leaving"
  | "flying"
  | "landed"
  | "arrived";

/** Where a flight is at one moment. */
export interface Progress {
  phase: Phase;
  /** How much of the way it has flown, from 0 to 1. */
  flown: number;
  kmLeft: number;
  /** Until the next thing that `headline` talks about. */
  minutesLeft: number;
  altitudeFeet: number;
  speedKmh: number;
}
