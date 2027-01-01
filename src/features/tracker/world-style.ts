import type { StyleSpecification } from "maplibre-gl";
import type { MultiLineString, MultiPolygon } from "geojson";
import { AIRPORTS } from "@/features/flights/places";
import type { AirportCode } from "@/features/flights/types";
import { drawNight } from "./route";
import { cityNames } from "./world";

const SEA = "#cfe5fd";
const LAND = "#fbfdff";
const BORDER = "#d3e0ef";
const NAME = "#6780a6";
/** One clear blue, so both land and sea stay clean in the dark. */
const NIGHT: [number, number, number] = [30, 112, 232];
const NIGHT_STRENGTH = 0.3;
const NIGHT_SIZE = 384;
/** The flat map ends here, as the poles would be endlessly tall. */
const EDGE = 85.0511;

export function nightPicture(now: number): string {
  const canvas = document.createElement("canvas");
  canvas.width = NIGHT_SIZE;
  canvas.height = NIGHT_SIZE;
  canvas
    .getContext("2d")
    ?.putImageData(drawNight(NIGHT_SIZE, now, NIGHT, NIGHT_STRENGTH), 0, 0);
  return canvas.toDataURL();
}

interface StyleParts {
  land: MultiPolygon;
  borders: MultiLineString;
  now: number;
  /** The zooms between which the globe opens out. Null for always a globe. */
  flattens: [number, number] | null;
  /** The cities of the flight have labels of their own. */
  without: AirportCode[];
}

export function worldStyle({
  land,
  borders,
  now,
  flattens,
  without,
}: StyleParts): StyleSpecification {
  const airports = (Object.keys(AIRPORTS) as AirportCode[])
    .filter((code) => !without.includes(code))
    .map((code) => AIRPORTS[code]);
  const ends = without.map((code) => AIRPORTS[code].position);
  const font = getComputedStyle(document.body)
    .fontFamily.split(",")[0]
    .replace(/["']/g, "");
  return {
    version: 8,
    projection: {
      type: flattens
        ? [
            "interpolate",
            ["linear"],
            ["zoom"],
            flattens[0],
            "vertical-perspective",
            flattens[1],
            "mercator",
          ]
        : "vertical-perspective",
    },
    sources: {
      land: { type: "geojson", data: land, maxzoom: 5, tolerance: 0.2 },
      borders: { type: "geojson", data: borders, maxzoom: 5, tolerance: 0.2 },
      cities: { type: "geojson", data: cityNames(airports, ends) },
      night: {
        type: "image",
        url: nightPicture(now),
        coordinates: [
          [-180, EDGE],
          [180, EDGE],
          [180, -EDGE],
          [-180, -EDGE],
        ],
      },
    },
    layers: [
      { id: "sea", type: "background", paint: { "background-color": SEA } },
      {
        id: "land",
        type: "fill",
        source: "land",
        paint: { "fill-color": LAND },
      },
      {
        id: "borders",
        type: "line",
        source: "borders",
        layout: { "line-join": "round" },
        paint: {
          "line-color": BORDER,
          "line-width": ["interpolate", ["linear"], ["zoom"], 1, 0.4, 5, 1.2],
        },
      },
      {
        id: "night",
        type: "raster",
        source: "night",
        paint: { "raster-fade-duration": 0 },
      },
      {
        id: "cities",
        type: "symbol",
        source: "cities",
        minzoom: 2.2,
        layout: {
          "text-field": ["get", "name"],
          "text-font": [font],
          "text-size": ["interpolate", ["linear"], ["zoom"], 2, 11, 5, 14],
          "text-padding": 14,
        },
        paint: {
          "text-color": NAME,
          "text-halo-color": "rgba(255, 255, 255, 0.35)",
          "text-halo-width": 1,
          "text-opacity": ["interpolate", ["linear"], ["zoom"], 2.2, 0, 2.8, 1],
        },
      },
    ],
  };
}
