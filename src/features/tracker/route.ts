import {
  MAP_SIZE,
  type Point,
  type Position,
  toMap,
} from "@/features/flights/map";

const STEPS = 96;
const radians = (degrees: number): number => (degrees * Math.PI) / 180;
const degrees = (angle: number): number => (angle * 180) / Math.PI;

/** The shortest way over the globe, as evenly spaced points on the map. */
export function routePoints(from: Position, to: Position): Point[] {
  const toVector = ([latitude, longitude]: Position) => {
    const [lat, lon] = [radians(latitude), radians(longitude)];
    return [
      Math.cos(lat) * Math.cos(lon),
      Math.cos(lat) * Math.sin(lon),
      Math.sin(lat),
    ];
  };
  const a = toVector(from);
  const b = toVector(to);
  const angle = Math.acos(
    a.reduce((total, value, index) => total + value * b[index], 0),
  );
  return Array.from({ length: STEPS + 1 }, (_, step) => {
    const share = step / STEPS;
    const [x, y, z] = a.map(
      (value, index) =>
        (value * Math.sin((1 - share) * angle) +
          b[index] * Math.sin(share * angle)) /
        Math.sin(angle),
    );
    return toMap([
      degrees(Math.atan2(z, Math.hypot(x, y))),
      degrees(Math.atan2(y, x)),
    ]);
  });
}

/** A place on the route, and the way a plane there points, in degrees. */
export function placeOnRoute(points: Point[], share: number) {
  const exact = Math.min(1, Math.max(0, share)) * (points.length - 1);
  const index = Math.min(points.length - 2, Math.floor(exact));
  const [start, end] = [points[index], points[index + 1]];
  const rest = exact - index;
  return {
    /** The last point before it. */
    index,
    x: start.x + (end.x - start.x) * rest,
    y: start.y + (end.y - start.y) * rest,
    // A plane drawn pointing up is at 0.
    turn: degrees(Math.atan2(end.y - start.y, end.x - start.x)) + 90,
  };
}

/** The part of the map on the screen: its middle, and pixels per map unit. */
export interface View extends Point {
  scale: number;
}

export interface Room {
  width: number;
  height: number;
  /** Kept clear of the route, for what lies over the map. */
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** Closer than this and the coast looks rough. */
export const MAX_SCALE = 3;

export const minScale = ({ width, height }: Room): number =>
  Math.max(width, height) / MAP_SIZE;

/** The closest view that shows every point. */
export function viewOf(points: Point[], room: Room, closest = 2.4): View {
  const xs = points.map(({ x }) => x);
  const ys = points.map(({ y }) => y);
  const [left, right] = [Math.min(...xs), Math.max(...xs)];
  const [top, bottom] = [Math.min(...ys), Math.max(...ys)];
  const scale = Math.max(
    minScale(room),
    Math.min(
      closest,
      (room.width - room.left - room.right) / (right - left || 1),
      (room.height - room.top - room.bottom) / (bottom - top || 1),
    ),
  );
  return {
    x: (left + right) / 2 - (room.left - room.right) / 2 / scale,
    y: (top + bottom) / 2 - (room.top - room.bottom) / 2 / scale,
    scale,
  };
}

/** The place where the sun is overhead. */
export function sunPosition(now: number): Position {
  const date = new Date(now);
  const yearStart = Date.UTC(date.getUTCFullYear(), 0, 1);
  const day = (now - yearStart) / 86_400_000;
  const latitude = -23.44 * Math.cos(((day + 10) / 365.24) * 2 * Math.PI);
  // The sun runs up to a quarter of an hour ahead of the clock, or behind it.
  const b = ((day - 81) / 364) * 2 * Math.PI;
  const ahead = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  const minutes = date.getUTCHours() * 60 + date.getUTCMinutes() + ahead;
  return [latitude, 180 - minutes / 4];
}

/** How dark it is, from 0 by day to 1 once the last light has gone. */
export function darknessAt(
  [latitude, longitude]: Position,
  [sunLatitude, sunLongitude]: Position,
): number {
  const lat = radians(latitude);
  const sun = radians(sunLatitude);
  const height =
    Math.sin(lat) * Math.sin(sun) +
    Math.cos(lat) * Math.cos(sun) * Math.cos(radians(longitude - sunLongitude));
  const below = -degrees(Math.asin(height));
  const share = Math.min(1, Math.max(0, (below + 4) / 18));
  return share * share * (3 - 2 * share);
}
