import type { FeatureCollection, MultiLineString, MultiPolygon } from "geojson";

/**
 * Land and borders from Natural Earth's public domain map data, at 1:50
 * million, with tiny corners and islands left out to keep it small.
 */
const DATA = "/illustrations/world.json";

interface World {
  maplibre: typeof import("maplibre-gl");
  land: MultiPolygon;
  borders: MultiLineString;
}

let world: Promise<World> | undefined;

async function load(): Promise<World> {
  const [maplibre, response] = await Promise.all([
    import("maplibre-gl"),
    fetch(DATA),
  ]);
  if (!response.ok) throw new Error(`The map answered ${response.status}`);
  maplibre.setWorkerUrl(
    new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).href,
  );
  return { maplibre, ...(await response.json()) };
}

/** The map is large, so the search page already starts loading it. */
export function loadWorld(): Promise<World> {
  world ??= load().catch((error) => {
    world = undefined;
    throw error;
  });
  return world;
}

/** Other large cities, so the map isn't empty between the airports. */
const CITIES: [name: string, longitude: number, latitude: number][] = [
  ["Dakar", -17.45, 14.69],
  ["Abidjan", -4.02, 5.35],
  ["Algiers", 3.06, 36.75],
  ["Tunis", 10.18, 36.81],
  ["Tripoli", 13.19, 32.89],
  ["Khartoum", 32.56, 15.5],
  ["Kinshasa", 15.27, -4.44],
  ["Luanda", 13.23, -8.84],
  ["Antananarivo", 47.51, -18.88],
  ["Lisbon", -9.14, 38.72],
  ["Dublin", -6.26, 53.35],
  ["Rome", 12.5, 41.9],
  ["Athens", 23.73, 37.98],
  ["Berlin", 13.4, 52.52],
  ["Stockholm", 18.07, 59.33],
  ["Warsaw", 21.01, 52.23],
  ["Kyiv", 30.52, 50.45],
  ["Moscow", 37.62, 55.76],
  ["Reykjavik", -21.94, 64.15],
  ["Riyadh", 46.68, 24.71],
  ["Tehran", 51.39, 35.69],
  ["Karachi", 67.01, 24.86],
  ["Mumbai", 72.88, 19.08],
  ["Delhi", 77.21, 28.61],
  ["Bangkok", 100.5, 13.76],
  ["Singapore", 103.82, 1.35],
  ["Jakarta", 106.85, -6.21],
  ["Beijing", 116.41, 39.9],
  ["Shanghai", 121.47, 31.23],
  ["Tokyo", 139.69, 35.69],
  ["Sydney", 151.21, -33.87],
  ["Perth", 115.86, -31.95],
  ["Los Angeles", -118.24, 34.05],
  ["Vancouver", -123.12, 49.28],
  ["Chicago", -87.63, 41.88],
  ["Miami", -80.19, 25.76],
  ["Mexico City", -99.13, 19.43],
  ["Bogotá", -74.07, 4.71],
  ["Lima", -77.04, -12.05],
  ["São Paulo", -46.63, -23.55],
  ["Buenos Aires", -58.38, -34.6],
];

/** How many degrees of room the cities of the flight need for their labels. */
const CLEAR = 6;

/** Names for the map, except close to the places in `ends`. */
export function cityNames(
  airports: { city: string; position: [number, number] }[],
  ends: [number, number][],
): FeatureCollection {
  const places = [
    ...airports.map(({ city, position }) => [city, position[1], position[0]]),
    ...CITIES,
  ].filter(([, longitude, latitude]) =>
    ends.every(
      (end) =>
        Math.hypot(Number(latitude) - end[0], Number(longitude) - end[1]) >
        CLEAR,
    ),
  ) as typeof CITIES;
  return {
    type: "FeatureCollection",
    features: places.map(([name, longitude, latitude]) => ({
      type: "Feature",
      properties: { name },
      geometry: { type: "Point", coordinates: [longitude, latitude] },
    })),
  };
}
