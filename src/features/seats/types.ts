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
  number: number;
  isExitRow: boolean;
  /** Seats on each side of the aisle, left to right. */
  left: Seat[];
  right: Seat[];
}

export interface Flight {
  id: string;
  number: string;
  /** Already formatted for display, for example "Mon 28 Dec". */
  date: string;
  from: string;
  to: string;
  rows: SeatRow[];
}

export interface Passenger {
  id: string;
  firstName: string;
  fullName: string;
  initials: string;
  type: "adult" | "child";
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
