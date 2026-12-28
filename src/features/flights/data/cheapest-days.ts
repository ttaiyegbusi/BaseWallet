import { lowestFare } from "../filters";
import { firstLeg } from "../journey";
import { DAYS_ON_SALE } from "../search";
import { addDays, addMonths, isMonth } from "../time";
import type { DayFares, FlightSearch, Offer } from "../types";
import { sampleOffers } from "./sample-offers";

/** How long people are away when they don't say. */
const USUAL_DAYS_AWAY = 7;

/** Flights that have already left can't be booked. */
export const bookable = (offers: Offer[], now: string): Offer[] =>
  offers.filter((offer) => firstLeg(offer.journeys[0]).departs > now);

const fareFor = (search: FlightSearch, now: string): number | null =>
  lowestFare(bookable(sampleOffers(search), now));

const withDate = (
  search: FlightSearch,
  index: number,
  date: string,
): FlightSearch => ({
  ...search,
  flights: search.flights.with(index, { ...search.flights[index], date }),
});

function daysBetween(first: string, last: string): string[] {
  const days: string[] = [];
  for (let day = first; day <= last; day = addDays(day, 1)) days.push(day);
  return days;
}

const latest = (...dates: string[]): string => dates.toSorted().at(-1)!;
const soonest = (...dates: string[]): string => dates.toSorted()[0];

/** The lowest fare for the trip on each day that one of its flights can leave. */
export function faresByDay(
  search: FlightSearch,
  index: number,
  now: string,
): DayFares {
  const today = now.slice(0, 10);
  const first = latest(today, search.flights[index - 1]?.date ?? today);
  const fares: DayFares = {};
  for (const day of daysBetween(first, addDays(today, DAYS_ON_SALE))) {
    let trip = withDate(search, index, day);
    // A later flight that no longer fits moves along.
    const next = search.flights[index + 1];
    if (next && next.date < day) {
      trip = withDate(trip, index + 1, addDays(day, USUAL_DAYS_AWAY));
    }
    const fare = fareFor(trip, now);
    if (fare !== null) fares[day] = fare;
  }
  return fares;
}

/**
 * Puts the cheapest day in place of each whole month. Returns null when the
 * month has no days left to fly on.
 */
export function pickCheapestDays(
  search: FlightSearch,
  now: string,
): FlightSearch | null {
  const today = now.slice(0, 10);
  const isFlexible = search.flights.map(({ date }) => isMonth(date));

  // Each starts on the last day it could leave, so the others have room.
  let picked = search;
  let limit = addDays(today, DAYS_ON_SALE);
  for (let index = search.flights.length - 1; index >= 0; index--) {
    const { date } = search.flights[index];
    if (isFlexible[index]) {
      const endOfMonth = addDays(`${addMonths(date, 1)}-01`, -1);
      picked = withDate(picked, index, soonest(endOfMonth, limit));
    }
    limit = picked.flights[index].date;
  }

  for (const [index, { date }] of search.flights.entries()) {
    if (!isFlexible[index]) continue;
    const before = picked.flights[index - 1]?.date;
    const first = latest(today, `${date}-01`, before ?? today);
    const days = daysBetween(first, picked.flights[index].date);
    if (days.length === 0) return null;

    // Between equal fares, the one nearest to a usual stay wins.
    const ideal = before ? addDays(before, USUAL_DAYS_AWAY) : first;
    const cheapest = days
      .map((day) => ({
        day,
        fare: fareFor(withDate(picked, index, day), now) ?? Infinity,
        distance: Math.abs(Date.parse(day) - Date.parse(ideal)),
      }))
      .toSorted((a, b) => a.fare - b.fare || a.distance - b.distance)[0];
    picked = withDate(picked, index, cheapest.day);
  }
  return picked;
}
