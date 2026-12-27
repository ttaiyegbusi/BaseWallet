export type AirportCode =
  "LOS" | "LHR" | "CMN" | "CDG" | "AMS" | "FRA" | "ADD" | "MAD";

export type AirlineId =
  | "air-france"
  | "southwest"
  | "klm"
  | "united"
  | "lufthansa"
  | "american"
  | "virgin-atlantic"
  | "ethiopian"
  | "air-peace"
  | "royal-air-maroc"
  | "british-airways";

export type Cabin = "economy" | "premium" | "business";

/** One plane, from take-off to landing. */
export interface Leg {
  airline: AirlineId;
  flightNumber: string;
  from: AirportCode;
  fromTerminal: string;
  to: AirportCode;
  toTerminal: string;
  /** Local time at the airport, for example "2026-11-13T23:00". */
  departs: string;
  arrives: string;
  minutes: number;
}

/** Everything flown in one direction, in order. */
export interface Journey {
  legs: Leg[];
}

/** A return trip that can be booked. Prices are in naira, per traveller. */
export interface Offer {
  /** Used in the address of every booking page. */
  reference: string;
  airline: AirlineId;
  outbound: Journey;
  inbound: Journey;
  baseFare: number;
  taxes: number;
  flexibleTicket: number;
  cabin: Cabin;
  cabinBagKg: number;
  /** Null when no checked bag is included. */
  checkedBag: { count: number; kg: number } | null;
  hasWifi: boolean;
}

/** Every offer for one pair of travel dates. */
export interface DateOffers {
  departDate: string;
  returnDate: string;
  offers: Offer[];
}
