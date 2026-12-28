import type { TravellerType } from "@/features/travellers/types";

export type AirportCode =
  | "LOS"
  | "ABV"
  | "PHC"
  | "KAN"
  | "ACC"
  | "NBO"
  | "ADD"
  | "CMN"
  | "RAK"
  | "CAI"
  | "JNB"
  | "CPT"
  | "ZNZ"
  | "LHR"
  | "MAN"
  | "CDG"
  | "AMS"
  | "FRA"
  | "MAD"
  | "IST"
  | "DXB"
  | "DOH"
  | "JFK"
  | "IAH"
  | "YYZ";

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

export type TripType = "one-way" | "return" | "multi-city";

/** One flight asked for in a search. */
export interface SearchedFlight {
  from: AirportCode;
  to: AirportCode;
  /**
   * For example "2026-11-13". Only a search that hasn't been priced yet can
   * have a whole month, "2026-11", for its cheapest day.
   */
  date: string;
}

/** How many of each are flying. */
export type GroupSize = Record<TravellerType, number>;

export interface FlightSearch {
  /** In travel order. A return trip has two. */
  flights: SearchedFlight[];
  cabin: Cabin;
  group: GroupSize;
  /** Checked bags wanted for each traveller. */
  checkedBags: number;
}

/** A trip that can be booked. Prices are in naira, per traveller. */
export interface Offer {
  /** Used in the address of every booking page. */
  reference: string;
  /** The search this trip answers. */
  search: FlightSearch;
  airline: AirlineId;
  /** One for each flight searched for, in the same order. */
  journeys: Journey[];
  baseFare: number;
  taxes: number;
  flexibleTicket: number;
  cabin: Cabin;
  cabinBagKg: number;
  /** Null when no checked bag is included. */
  checkedBag: { count: number; kg: number } | null;
  hasWifi: boolean;
}

/** The lowest fare on each day that has one. */
export type DayFares = Record<string, number>;

/** Every offer for one set of travel dates. */
export interface DateOffers {
  search: FlightSearch;
  offers: Offer[];
}
