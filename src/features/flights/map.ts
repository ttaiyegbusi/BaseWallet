import { AIRPORTS } from "./places";
import type { AirportCode } from "./types";

/**
 * The map is public/illustrations/world-map.svg, drawn from Natural Earth's
 * free map data. It is a square world in the usual web map projection.
 */
export const MAP_SIZE = 4_000;
const EARTH_RADIUS_KM = 6_371;

/** Latitude and longitude. */
export type Position = [number, number];

export interface Point {
  x: number;
  y: number;
}

/** Where a place is on the map picture. */
export function toMap([latitude, longitude]: Position): Point {
  const angle = Math.PI / 4 + (latitude * Math.PI) / 360;
  return {
    x: ((longitude + 180) / 360) * MAP_SIZE,
    y: MAP_SIZE / 2 - (MAP_SIZE / (2 * Math.PI)) * Math.log(Math.tan(angle)),
  };
}

export function kmBetween(from: AirportCode, to: AirportCode): number {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const [lat1, lon1] = AIRPORTS[from].position.map(radians);
  const [lat2, lon2] = AIRPORTS[to].position.map(radians);
  const h =
    Math.sin((lat2 - lat1) / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin((lon2 - lon1) / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}
