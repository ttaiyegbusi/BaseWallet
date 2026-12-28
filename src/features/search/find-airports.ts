import { AIRPORTS } from "@/features/flights/places";
import type { AirportCode } from "@/features/flights/types";

const plain = (text: string): string =>
  text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

const SEARCHABLE = (Object.keys(AIRPORTS) as AirportCode[]).map((code) => {
  const { city, name, country, alsoFoundBy = "" } = AIRPORTS[code];
  return {
    code,
    city: plain(city),
    words: plain(`${code} ${city} ${name} ${country} ${alsoFoundBy}`),
  };
});

/** Airports whose code, city, name or country has every word typed. */
export function findAirports(typed: string): AirportCode[] {
  const query = plain(typed.trim());
  const words = query.split(/\s+/);
  const isBest = (airport: (typeof SEARCHABLE)[number]) =>
    airport.code.toLowerCase() === query || airport.city.startsWith(query);
  return SEARCHABLE.filter((airport) =>
    words.every((word) => ` ${airport.words}`.includes(` ${word}`)),
  )
    .toSorted((a, b) => Number(isBest(b)) - Number(isBest(a)))
    .map(({ code }) => code);
}
