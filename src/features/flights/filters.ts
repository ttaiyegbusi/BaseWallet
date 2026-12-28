import {
  farePrice,
  firstLeg,
  journeyMinutes,
  lastLeg,
  layovers,
  stopAirports,
  stopCount,
} from "./journey";
import { tripType } from "./search";
import { minuteOfDay } from "./time";
import type {
  AirlineId,
  AirportCode,
  Cabin,
  FlightSearch,
  Offer,
} from "./types";

export type StopFilter = "0" | "1" | "2+";
export type Range = [from: number, to: number];

/** An empty list, false or null means that filter is off. */
export interface Filters {
  stops: StopFilter[];
  cabinBag: boolean;
  checkedBag: boolean;
  cabins: Cabin[];
  wifi: boolean;
  /** Trips that put two airlines together. */
  mixedAirlines: boolean;
  redEye: boolean;
  longer: boolean;
  outboundTime: Range | null;
  returnTime: Range | null;
  duration: Range | null;
  layover: Range | null;
  airports: AirportCode[];
  airlines: AirlineId[];
  maxPrice: number | null;
}

export const NO_FILTERS: Filters = {
  stops: [],
  cabinBag: false,
  checkedBag: false,
  cabins: [],
  wifi: false,
  mixedAirlines: false,
  redEye: false,
  longer: false,
  outboundTime: null,
  returnTime: null,
  duration: null,
  layover: null,
  airports: [],
  airlines: [],
  maxPrice: null,
};

/** What is ticked when the results open. */
export const filtersFor = (search: FlightSearch): Filters => ({
  ...NO_FILTERS,
  checkedBag: search.checkedBags > 0,
});

export const SORTS = {
  cheapest: "Cheapest",
  best: "Best",
  fastest: "Fastest",
  "earliest-departure": "Earliest Departure",
  "latest-departure": "Latest Departure",
  "earliest-arrival": "Earliest Arrival",
} as const;
export type Sort = keyof typeof SORTS;

/** Where a time filter ends when it covers the whole day. */
export const DAY_END = 24 * 60;

const LONG_TRIP_MINUTES = 11 * 60;
const RED_EYE_FROM = 21 * 60;

export function stopFilterOf(offer: Offer): StopFilter {
  const stops = Math.max(...offer.journeys.map(stopCount));
  return stops >= 2 ? "2+" : stops === 1 ? "1" : "0";
}

export const isLongTrip = (offer: Offer): boolean =>
  journeyMinutes(offer.journeys[0]) > LONG_TRIP_MINUTES;

function isRedEye(offer: Offer): boolean {
  const [outbound] = offer.journeys;
  const { departs } = firstLeg(outbound);
  return (
    minuteOfDay(departs) >= RED_EYE_FROM &&
    lastLeg(outbound).arrives.slice(0, 10) > departs.slice(0, 10)
  );
}

const mixesAirlines = (offer: Offer): boolean =>
  offer.journeys.some(
    ({ legs }) => new Set(legs.map((leg) => leg.airline)).size > 1,
  );

const allows = <T>(chosen: T[], value: T) =>
  chosen.length === 0 || chosen.includes(value);

const inRange = (range: Range | null, value: number) =>
  range === null || (value >= range[0] && value <= range[1]);

export function matches(offer: Offer, filters: Filters): boolean {
  const { journeys } = offer;
  const [outbound, inbound] = journeys;
  const isReturnTrip = tripType(offer.search) === "return";
  return (
    allows(filters.stops, stopFilterOf(offer)) &&
    (!filters.cabinBag || offer.cabinBagKg > 0) &&
    (!filters.checkedBag || offer.checkedBag !== null) &&
    allows(filters.cabins, offer.cabin) &&
    (!filters.wifi || offer.hasWifi) &&
    (!filters.mixedAirlines || mixesAirlines(offer)) &&
    (!filters.redEye || isRedEye(offer)) &&
    (!filters.longer || isLongTrip(offer)) &&
    inRange(filters.outboundTime, minuteOfDay(firstLeg(outbound).departs)) &&
    (!isReturnTrip ||
      inRange(filters.returnTime, minuteOfDay(firstLeg(inbound).departs))) &&
    inRange(filters.duration, journeyMinutes(outbound)) &&
    journeys
      .flatMap(layovers)
      .every((stop) => inRange(filters.layover, stop.minutes)) &&
    (filters.airports.length === 0 ||
      journeys
        .flatMap(stopAirports)
        .some((code) => filters.airports.includes(code))) &&
    allows(filters.airlines, offer.airline) &&
    (filters.maxPrice === null || farePrice(offer) <= filters.maxPrice)
  );
}

const byPrice = (a: Offer, b: Offer) => farePrice(a) - farePrice(b);
const byDuration = (a: Offer, b: Offer) =>
  journeyMinutes(a.journeys[0]) - journeyMinutes(b.journeys[0]);
const byDeparture = (a: Offer, b: Offer) =>
  firstLeg(a.journeys[0]).departs.localeCompare(
    firstLeg(b.journeys[0]).departs,
  );

const COMPARE: Record<Sort, (a: Offer, b: Offer) => number> = {
  cheapest: byPrice,
  // Fewest stops first, then the lowest fare.
  best: (a, b) =>
    stopCount(a.journeys[0]) - stopCount(b.journeys[0]) || byPrice(a, b),
  fastest: (a, b) => byDuration(a, b) || byPrice(a, b),
  "earliest-departure": byDeparture,
  "latest-departure": (a, b) => byDeparture(b, a),
  "earliest-arrival": (a, b) =>
    lastLeg(a.journeys[0]).arrives.localeCompare(
      lastLeg(b.journeys[0]).arrives,
    ),
};

export function sortOffers(offers: Offer[], sort: Sort): Offer[] {
  return offers.toSorted(COMPARE[sort]);
}

export function lowestFare(offers: Offer[]): number | null {
  return offers.length === 0 ? null : Math.min(...offers.map(farePrice));
}
