import { tripTotal } from "@/features/booking/price";
import {
  firstLeg,
  isLongWait,
  journeyMinutes,
  layovers,
  stopCount,
} from "@/features/flights/journey";
import { departDateOf, groupTotal } from "@/features/flights/search";
import {
  formatDate,
  formatDateRange,
  minutesBetween,
} from "@/features/flights/time";
import type { AirportCode, Offer } from "@/features/flights/types";
import { formatNaira } from "@/lib/format-naira";
import { cityOf } from "./describe";
import { datesThere, timeThere } from "./plan";

/** The flights for a trip that starts on this day. */
export interface FlightDay {
  date: string;
  offers: Offer[];
}

/** What someone can ask of another flight in the chat. */
export type FlightWish =
  "earlier" | "later" | "cheaper" | "faster" | "direct" | "other";

/** Waits of three hours or more, on the way there and back. */
export const longWaits = (
  offer: Offer,
): { airport: AirportCode; minutes: number; isBack: boolean }[] =>
  offer.journeys.flatMap((journey, index) =>
    layovers(journey)
      .filter(({ minutes }) => isLongWait(minutes))
      .map((wait) => ({ ...wait, isBack: index === 1 })),
  );
export const hasLongWait = (offer: Offer): boolean =>
  longWaits(offer).length > 0;

/** "3h 40m", "3h" or "40m" */
export function shortDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours > 0 && `${hours}h`, (rest > 0 || hours === 0) && `${rest}m`]
    .filter(Boolean)
    .join(" ");
}

export const flightsTotal = (offer: Offer): number =>
  tripTotal(offer, groupTotal(offer.search.group));
const flyingMinutes = (offer: Offer): number =>
  offer.journeys.reduce((total, journey) => total + journeyMinutes(journey), 0);
const minutesThere = (offer: Offer): number => {
  const { from, to } = timeThere(offer);
  return minutesBetween(from, to);
};
const leaves = (offer: Offer): string => firstLeg(offer.journeys[0]).departs;
const lands = (offer: Offer): string => timeThere(offer).from;
const isDirect = (offer: Offer): boolean =>
  offer.journeys.every((journey) => stopCount(journey) === 0);

/** "There is a 3h 40m wait in Casablanca on the way back" */
export function describeWaits(offer: Offer): string[] {
  const waits = longWaits(offer).map(({ airport, minutes, isBack }) => ({
    wait: `There is a ${shortDuration(minutes)} wait in ${cityOf(airport)}`,
    isBack,
  }));
  const [first, second] = waits;
  if (waits.length === 2 && first.wait === second.wait) {
    return [`${first.wait} each way`];
  }
  return waits.map(
    ({ wait, isBack }) => `${wait} on the way ${isBack ? "back" : "there"}`,
  );
}

/** "₦40,000 more", for everyone together */
export function describePriceChange(offer: Offer, current: Offer): string {
  const change = flightsTotal(offer) - flightsTotal(current);
  if (change === 0) return "Same price";
  return `${formatNaira(Math.abs(change))} ${change > 0 ? "more" : "less"}`;
}

/** What another flight does to the trip, most important first. */
export function describeEffects(offer: Offer, current: Offer): string[] {
  const dates = datesThere(offer);
  const isMoved = departDateOf(offer.search) !== departDateOf(current.search);
  const earlier = minutesBetween(lands(offer), lands(current));
  const extra = minutesThere(offer) - minutesThere(current);
  const city = cityOf(offer.search.flights[0].to);
  return [
    isMoved
      ? `Your trip moves to ${formatDateRange(dates[0], dates.at(-1)!)}`
      : earlier === 0
        ? "You land at the same time"
        : `You land ${shortDuration(Math.abs(earlier))} ${earlier > 0 ? "earlier" : "later"}`,
    ...(extra === 0
      ? []
      : [
          `You get ${shortDuration(Math.abs(extra))} ${extra > 0 ? "more" : "less"} in ${city}`,
        ]),
  ];
}

/** Lowest first. Long waits always come after the rest. */
const sortBy = (offers: Offer[], value: (offer: Offer) => number): Offer[] =>
  offers.toSorted(
    (a, b) =>
      Number(hasLongWait(a)) - Number(hasLongWait(b)) ||
      value(a) - value(b) ||
      flightsTotal(a) - flightsTotal(b),
  );

const others = (offers: Offer[], current: Offer): Offer[] =>
  offers.filter(({ reference }) => reference !== current.reference);

/**
 * The flights that are best at something, then all the others. The first ones
 * have no long wait where possible. The cheapest comes third even with a long
 * wait, because the days show its price.
 */
export function sortSuggestions(offers: Offer[], current: Offer): Offer[] {
  const left = others(offers, current);
  const best = [
    flightsTotal,
    flyingMinutes,
    (offer: Offer) => -minutesThere(offer),
  ].flatMap((value) => sortBy(left, value).slice(0, 1));
  const cheapest = left.toSorted((a, b) => flightsTotal(a) - flightsTotal(b));
  return [
    ...new Set([
      ...[...new Set(best)].slice(0, 2),
      ...cheapest.slice(0, 1),
      ...best,
      ...sortBy(left, flightsTotal),
    ]),
  ];
}

/** What a flight is better at than any other on its day. */
export function labelsFor(offer: Offer, offers: Offer[]): string[] {
  const isBest = (value: (offer: Offer) => number) =>
    others(offers, offer).every((other) => value(offer) < value(other));
  return [
    ...(isBest(flightsTotal) ? ["Cheapest"] : []),
    ...(isBest(flyingMinutes) ? ["Fastest"] : []),
    ...(isBest((other) => -minutesThere(other)) ? ["Most time there"] : []),
  ];
}

const isCheaperThan = (current: Offer) => (offer: Offer) =>
  flightsTotal(offer) < flightsTotal(current);

/** The flight that fits a wish best, or null when there is none. */
export function findFlight(
  days: FlightDay[],
  current: Offer,
  wish: FlightWish,
): Offer | null {
  const date = departDateOf(current.search);
  const sameDay = others(
    days.find((day) => day.date === date)?.offers ?? [],
    current,
  );
  const matches: Record<FlightWish, () => Offer[]> = {
    earlier: () =>
      sortBy(
        sameDay.filter((offer) => lands(offer) < lands(current)),
        (offer) => Date.parse(lands(offer)),
      ),
    later: () =>
      sortBy(
        sameDay.filter((offer) => leaves(offer) > leaves(current)),
        (offer) => -Date.parse(leaves(offer)),
      ),
    cheaper: () => [
      ...sortBy(sameDay.filter(isCheaperThan(current)), flightsTotal),
      // Another day is often the only way to pay less.
      ...sortBy(
        days.flatMap(({ offers }) => offers.filter(isCheaperThan(current))),
        flightsTotal,
      ),
    ],
    faster: () =>
      sortBy(
        sameDay.filter(
          (offer) => flyingMinutes(offer) < flyingMinutes(current),
        ),
        flyingMinutes,
      ),
    direct: () =>
      isDirect(current) ? [] : sortBy(sameDay.filter(isDirect), flightsTotal),
    other: () => sortSuggestions(sameDay, current),
  };
  return matches[wish]()[0] ?? null;
}

/** "Fri 5 Feb" */
export const leavingDay = (offer: Offer): string => formatDate(leaves(offer));
