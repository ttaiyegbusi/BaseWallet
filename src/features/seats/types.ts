import type { TravellerType } from "@/features/travellers/types";

export type SeatKind = "standard" | "comfort" | "exit";
export type SeatPosition = "Window" | "Middle" | "Aisle";

export interface Seat {
  /** Row and column, for example "4C". */
  id: string;
  kind: SeatKind;
  position: SeatPosition;
  available: boolean;
}

export interface SeatRow {
  type: "row";
  number: number;
  /** One list per block of seats, left to right, with an aisle between each. */
  blocks: Seat[][];
}

export type Facility = "toilet" | "galley";

/** A strip across the cabin with no seats in it. */
export interface FacilityRow {
  type: "facilities";
  id: string;
  /** What fills each seat block, or null where it is empty. */
  blocks: (Facility | null)[];
  hasExitDoors: boolean;
}

/** A wall or curtain between two parts of the cabin. */
export interface CabinDivider {
  type: "divider";
  id: string;
}

export type CabinItem = SeatRow | FacilityRow | CabinDivider;

export interface Flight {
  id: string;
  number: string;
  /** Already formatted for display, for example "Mon 28 Dec". */
  date: string;
  from: string;
  fromCode: string;
  to: string;
  toCode: string;
  /** Seat letters in each block, for example ABC, DEFG, HJK. */
  columns: string[][];
  /** Everything in the cabin, front to back. */
  cabin: CabinItem[];
  /** First and last rows beside the wing. */
  wingRows: [number, number];
}

export interface Passenger {
  id: string;
  firstName: string;
  fullName: string;
  initials: string;
  type: TravellerType;
  /** Known for children only. */
  age?: number;
}

/** Everything the seat page needs. The API returns this shape. */
export interface SeatBooking {
  reference: string;
  passengers: Passenger[];
  /** In travel order. */
  flights: Flight[];
  /** Price per seat in naira. */
  prices: Record<SeatKind, number>;
}
