import type { Position } from "@/features/flights/map";

/** Longitude and latitude, in the order that maps use. */
export type LngLat = [number, number];

interface Flat {
  x: number;
  y: number;
}

const STEPS = 120;
/** How far a route bends at least, as a share of its length. */
const LEAST_BEND = 0.13;
const radians = (degrees: number): number => (degrees * Math.PI) / 180;
const degrees = (angle: number): number => (angle * 180) / Math.PI;
const clamp = (value: number, low: number, high: number): number =>
  Math.min(high, Math.max(low, value));

/** A place on the flat map, where the world is 1 wide and 1 high. */
const toFlat = ([longitude, latitude]: LngLat): Flat => ({
  x: (longitude + 180) / 360,
  y:
    0.5 -
    Math.log(Math.tan(Math.PI / 4 + radians(latitude) / 2)) / (2 * Math.PI),
});

const fromFlat = ({ x, y }: Flat): LngLat => [
  x * 360 - 180,
  degrees(Math.atan(Math.sinh(Math.PI * (1 - 2 * y)))),
];

/** The shortest way over the globe, as evenly spaced places. */
function shortestWay(from: Position, to: Position): LngLat[] {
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
    return [
      degrees(Math.atan2(y, x)),
      degrees(Math.atan2(z, Math.hypot(x, y))),
    ];
  });
}

/**
 * The line on the map. The shortest way between north and south looks straight,
 * so it gets a gentle bend.
 */
export function routeLine(from: Position, to: Position): LngLat[] {
  const flat = shortestWay(from, to).map(toFlat);
  const [start, middle, end] = [flat[0], flat[STEPS / 2], flat[STEPS]];
  const [dx, dy] = [end.x - start.x, end.y - start.y];
  const length = Math.hypot(dx, dy);
  // Points up on the map, or west for a route that goes straight up or down.
  const turn = dx > 0 || (dx === 0 && dy < 0) ? 1 : -1;
  const across = { x: (dy / length) * turn, y: (-dx / length) * turn };
  const bend =
    (middle.x - (start.x + end.x) / 2) * across.x +
    (middle.y - (start.y + end.y) / 2) * across.y;
  const side = bend < -0.02 * length ? -1 : 1;
  const extra = Math.max(0, LEAST_BEND * length - Math.abs(bend)) * side;
  return flat.map(({ x, y }, step) => {
    const more = extra * 4 * (step / STEPS) * (1 - step / STEPS);
    return fromFlat({ x: x + across.x * more, y: y + across.y * more });
  });
}

/** A place on the line, and the point of the line just before it. */
export function placeOnRoute(
  line: LngLat[],
  share: number,
): { index: number; at: LngLat } {
  const exact = clamp(share, 0, 1) * (line.length - 1);
  const index = Math.min(line.length - 2, Math.floor(exact));
  const [start, end] = [line[index], line[index + 1]];
  const rest = exact - index;
  return {
    index,
    at: [
      start[0] + (end[0] - start[0]) * rest,
      start[1] + (end[1] - start[1]) * rest,
    ],
  };
}

/** How much of each side is covered, or kept free, in pixels. */
export interface Padding {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export interface Room extends Padding {
  width: number;
  height: number;
}

export interface Camera {
  center: LngLat;
  zoom: number;
}

/** At zoom 0 the whole flat world is this wide. */
const WORLD_SIZE = 512;
const CLOSEST_FIT = 4.3;

/** The closest view of the flat map that shows the whole line. */
export function cameraFor(line: LngLat[], room: Room): Camera {
  const flat = line.map(toFlat);
  const xs = flat.map(({ x }) => x);
  const ys = flat.map(({ y }) => y);
  const [left, right] = [Math.min(...xs), Math.max(...xs)];
  const [top, bottom] = [Math.min(...ys), Math.max(...ys)];
  const scale = Math.min(
    (room.width - room.left - room.right) / (right - left || 1e-6),
    (room.height - room.top - room.bottom) / (bottom - top || 1e-6),
  );
  return {
    center: fromFlat({ x: (left + right) / 2, y: (top + bottom) / 2 }),
    zoom: Math.min(CLOSEST_FIT, Math.log2(scale / WORLD_SIZE)),
  };
}

/**
 * The same zoom makes a globe smaller when a place near its poles is in front,
 * to match the flat map. This is what has to be added to keep its size.
 */
const zoomAtLatitude = (latitude: number): number =>
  Math.log2(Math.cos(radians(latitude)));

/** How the map opens: a whole globe first, and the flat route at the end. */
export interface Opening {
  globe: Camera;
  route: Camera;
  /** The zooms between which the globe opens out. Null if it stays a globe. */
  flattens: [number, number] | null;
}

/** With less zoom than this between them, there is no room to open out. */
const LEAST_ZOOM = 0.8;

export function planOpening(line: LngLat[], room: Room): Opening {
  const route = cameraFor(line, room);
  const radius =
    Math.min(
      room.width * 0.84,
      (room.height - Math.min(room.bottom, room.height * 0.1)) * 0.68,
    ) / 2;
  const zoom =
    Math.log2((radius * 2 * Math.PI) / WORLD_SIZE) +
    zoomAtLatitude(route.center[1]);
  const globe = { center: route.center, zoom };
  const between = route.zoom - zoom;
  if (between < LEAST_ZOOM) {
    return { globe, route: { ...globe }, flattens: null };
  }
  return {
    globe,
    route,
    flattens: [zoom + between * 0.55, zoom + between * 0.97],
  };
}

/** When each part of the opening happens, in seconds. */
const SPIN_SECONDS = 2.7;
const EXPAND = [1.1, 2.8];
const FLY = [2.75, 4.45];
const SPIN_DEGREES = 250;
const START_LATITUDE = 12;
export const OPENING_SECONDS = FLY[1];
/** The first city is there before the plane leaves it. */
export const FIRST_CITY_SECONDS = 2.5;

const share = (time: number, [start, end]: number[]): number =>
  clamp((time - start) / (end - start), 0, 1);
/** Gathers speed and comes to rest, with no sudden start or stop. */
const glide = (t: number): number => t * t * t * (t * (t * 6 - 15) + 10);

/** Where the camera is a number of seconds into the opening. */
export function openingAt(time: number, { globe, route }: Opening) {
  const spun = 1 - (1 - share(time, [0, SPIN_SECONDS])) ** 4;
  const expanded = glide(share(time, EXPAND));
  const latitude =
    START_LATITUDE + (route.center[1] - START_LATITUDE) * glide(spun);
  const steady = (camera: Camera) =>
    camera.zoom - zoomAtLatitude(camera.center[1]);
  return {
    center: [route.center[0] - SPIN_DEGREES * (1 - spun), latitude] as LngLat,
    zoom:
      steady(globe) +
      (steady(route) - steady(globe)) * expanded +
      zoomAtLatitude(latitude),
    /** How far the space for the panel has opened. */
    expanded,
    flown: glide(share(time, FLY)),
  };
}

/** How a globe looks on the screen, and how far round it can be seen. */
export function globeShape({ center, zoom }: Camera, height: number) {
  const radius =
    (WORLD_SIZE * 2 ** (zoom - zoomAtLatitude(center[1]))) / (2 * Math.PI);
  // The camera is one and a half screens away.
  const distance = height * 1.5;
  return {
    radius:
      (distance * radius) / Math.sqrt(distance ** 2 + 2 * distance * radius),
    horizon: degrees(Math.acos(radius / (radius + distance))),
  };
}

/** The angle between two places, seen from the middle of the globe. */
export function degreesBetween(a: LngLat, b: LngLat): number {
  const [lat1, lat2] = [radians(a[1]), radians(b[1])];
  return degrees(
    Math.acos(
      clamp(
        Math.sin(lat1) * Math.sin(lat2) +
          Math.cos(lat1) * Math.cos(lat2) * Math.cos(radians(a[0] - b[0])),
        -1,
        1,
      ),
    ),
  );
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
  sun: Position,
): number {
  const below = degreesBetween([longitude, latitude], [sun[1], sun[0]]) - 90;
  return glide(clamp((below + 3) / 17, 0, 1));
}

/** The picture ends before the poles, so the night fades out on the way there. */
const NIGHT_FADES = [68, 82];

/** A square picture of the night, as wide and as high as the flat map. */
export function drawNight(
  size: number,
  now: number,
  [red, green, blue]: [number, number, number],
  strength: number,
): ImageData {
  const picture = new ImageData(size, size);
  const sun = sunPosition(now);
  for (let row = 0; row < size; row++) {
    for (let column = 0; column < size; column++) {
      const [longitude, latitude] = fromFlat({
        x: (column + 0.5) / size,
        y: (row + 0.5) / size,
      });
      const dark =
        darknessAt([latitude, longitude], sun) *
        (1 - glide(share(Math.abs(latitude), NIGHT_FADES)));
      picture.data.set(
        [red, green, blue, dark * strength * 255],
        (row * size + column) * 4,
      );
    }
  }
  return picture;
}
