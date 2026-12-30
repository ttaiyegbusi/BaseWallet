import { AIRLINE_NAMES, AIRPORTS } from "./places";
import { addMinutesAcrossZones, minutesBetween } from "./time";
import type { AirportCode, Journey, Leg, Offer } from "./types";

export const firstLeg = (journey: Journey): Leg => journey.legs[0];
export const lastLeg = (journey: Journey): Leg =>
  journey.legs[journey.legs.length - 1];

/** Local time at the airport where the plane lands. */
export function landingTime(
  departs: string,
  minutes: number,
  from: AirportCode,
  to: AirportCode,
): string {
  return addMinutesAcrossZones(
    departs,
    minutes,
    AIRPORTS[from].timeZone,
    AIRPORTS[to].timeZone,
  );
}

/** Time spent waiting between each pair of planes. */
export function layovers(
  journey: Journey,
): { airport: AirportCode; minutes: number }[] {
  return journey.legs.slice(1).map((leg, index) => ({
    airport: leg.from,
    minutes: minutesBetween(journey.legs[index].arrives, leg.departs),
  }));
}

const LONG_WAIT_MINUTES = 3 * 60;

export const isLongWait = (minutes: number): boolean =>
  minutes >= LONG_WAIT_MINUTES;

/** Door to door, including layovers. */
export function journeyMinutes(journey: Journey): number {
  return (
    journey.legs.reduce((total, leg) => total + leg.minutes, 0) +
    layovers(journey).reduce((total, stop) => total + stop.minutes, 0)
  );
}

export const stopCount = (journey: Journey): number => journey.legs.length - 1;

export function stopsLabel(journey: Journey): string {
  const stops = stopCount(journey);
  if (stops === 0) return "Direct";
  return stops === 1 ? "1 Stop" : `${stops} Stops`;
}

export function stopAirports(journey: Journey): AirportCode[] {
  return layovers(journey).map((stop) => stop.airport);
}

/** The fare shown on the results page. The flexible ticket is added later. */
export const farePrice = (offer: Offer): number => offer.baseFare + offer.taxes;

export const airlineName = (offer: Offer): string =>
  AIRLINE_NAMES[offer.airline];

export function routeTitle(journey: Journey): string {
  return `${AIRPORTS[firstLeg(journey).from].city} – ${AIRPORTS[lastLeg(journey).to].city}`;
}
