import { AIRPORTS } from "./places";
import { addDays, isEarlier, isMonth } from "./time";
import type {
  AirportCode,
  Cabin,
  FlightSearch,
  GroupSize,
  SearchedFlight,
  TripType,
} from "./types";

export const MAX_FLIGHTS = 5;
export const MAX_TRAVELLERS = 9;
export const MAX_CHECKED_BAGS = 2;
/** Airlines sell tickets about this far ahead. */
export const DAYS_ON_SALE = 330;
const CABINS: Cabin[] = ["economy", "premium", "business"];

export const TRIP_NAMES: Record<TripType, string> = {
  "one-way": "One Way",
  return: "Round Trip",
  "multi-city": "Multi City",
};

export function tripType({ flights }: FlightSearch): TripType {
  if (flights.length === 1) return "one-way";
  const [out, back] = flights;
  const goesBack = out.from === back.to && out.to === back.from;
  return flights.length === 2 && goesBack ? "return" : "multi-city";
}

export const departDateOf = (search: FlightSearch): string =>
  search.flights[0].date;
/** The day of the last flight. */
export const lastDateOf = (search: FlightSearch): string =>
  search.flights[search.flights.length - 1].date;

/** The same trip, some days earlier or later. */
export function shiftDates(search: FlightSearch, days: number): FlightSearch {
  return {
    ...search,
    flights: search.flights.map((flight) => ({
      ...flight,
      date: addDays(flight.date, days),
    })),
  };
}

/** "Departure", "Return" or "Flight 2" */
export function flightName(search: FlightSearch, index: number): string {
  if (tripType(search) === "multi-city") return `Flight ${index + 1}`;
  return index === 0 ? "Departure" : "Return";
}

export const groupTotal = ({ adult, child, infant }: GroupSize): number =>
  adult + child + infant;

/** Each infant sits with an adult, so there can't be more infants. */
export const isAllowedGroup = (group: GroupSize): boolean =>
  group.adult >= 1 &&
  group.infant <= group.adult &&
  groupTotal(group) <= MAX_TRAVELLERS;

/**
 * Writes a search as text for a web address, for example
 * "los-lhr-2026-11-13_lhr-los-2026-11-15_economy_3-2-1_0".
 */
export function writeSearch(search: FlightSearch): string {
  const { flights, cabin, group, checkedBags } = search;
  return [
    ...flights.map(({ from, to, date }) => `${from}-${to}-${date}`),
    cabin,
    `${group.adult}-${group.child}-${group.infant}`,
    checkedBags,
  ]
    .join("_")
    .toLowerCase();
}

function readFlight(text: string): SearchedFlight | null {
  const match = text.match(/^([a-z]{3})-([a-z]{3})-(\d{4}-\d{2}(?:-\d{2})?)$/);
  if (!match) return null;
  const from = match[1].toUpperCase();
  const to = match[2].toUpperCase();
  const date = match[3];
  const day = new Date(`${isMonth(date) ? `${date}-01` : date}T00:00:00Z`);
  const isRealDay =
    !Number.isNaN(day.getTime()) && day.toISOString().startsWith(date);
  if (!isRealDay || from === to) return null;
  if (!Object.hasOwn(AIRPORTS, from) || !Object.hasOwn(AIRPORTS, to)) {
    return null;
  }
  return { from: from as AirportCode, to: to as AirportCode, date };
}

/** Like `readSearch`, but a flight can have a whole month for its date. */
export function readFlexibleSearch(text: string): FlightSearch | null {
  const parts = text.toLowerCase().split("_");
  if (parts.length < 4 || parts.length > MAX_FLIGHTS + 3) return null;
  const [cabinText, groupText, bagsText] = parts.slice(-3);

  const flights = parts.slice(0, -3).map(readFlight);
  if (!flights.every((flight) => flight !== null)) return null;
  const isInOrder = flights.every(
    (flight, index) =>
      index === 0 || !isEarlier(flight.date, flights[index - 1].date),
  );

  const cabin = CABINS.find((name) => name === cabinText);
  if (!isInOrder || !cabin) return null;
  if (!/^\d-\d-\d$/.test(groupText) || !/^\d$/.test(bagsText)) return null;
  const [adult, child, infant] = groupText.split("-").map(Number);
  const group = { adult, child, infant };
  const checkedBags = Number(bagsText);
  if (!isAllowedGroup(group) || checkedBags > MAX_CHECKED_BAGS) return null;

  return { flights, cabin, group, checkedBags };
}

/** Reads `writeSearch` back, or returns null if anything in it is wrong. */
export function readSearch(text: string): FlightSearch | null {
  const search = readFlexibleSearch(text);
  return search?.flights.some(({ date }) => isMonth(date)) ? null : search;
}

export const resultsHref = (search: FlightSearch): string =>
  `/flights?q=${writeSearch(search)}`;
/** The search page with this search filled in. */
export const editSearchHref = (search: FlightSearch): string =>
  `/?q=${writeSearch(search)}`;

/** An offer's reference is its airline and the search it answers. */
export const writeReference = (airline: string, search: FlightSearch): string =>
  `${airline}_${writeSearch(search)}`;

export function readReference(
  reference: string,
): { airline: string; search: FlightSearch } | null {
  const [airline, ...rest] = reference.toLowerCase().split("_");
  const search = readSearch(rest.join("_"));
  return search && { airline, search };
}
