import { DAY_END, type Filters, type StopFilter } from "./filters";
import { AIRLINE_NAMES } from "./places";
import type { AirlineId } from "./types";

const UNITS: Record<string, number> = {
  m: 1_000_000,
  million: 1_000_000,
  k: 1_000,
  thousand: 1_000,
};

function readPrice(text: string): number | null {
  const match = text.match(
    /(?:under|below|less than|max(?:imum)?(?: of)?|up to)\s*(?:₦|ngn|n)?\s*(\d[\d,]*(?:\.\d+)?)\s*(million|thousand|m|k)?\b/,
  );
  if (!match) return null;
  // "under 9 pm" is a time and "under 8 hours" is a duration, not a price.
  const after = text.slice(match.index! + match[0].length);
  if (/^\s*(am|pm|h|hours?|hrs?)\b/.test(after)) return null;
  return Number(match[1].replaceAll(",", "")) * (UNITS[match[2]] ?? 1);
}

function readTime(text: string, word: "after" | "before"): number | null {
  const match = text.match(
    new RegExp(`${word}\\s*(\\d{1,2})(?::(\\d{2}))?\\s*(am|pm)?\\b`),
  );
  if (!match) return null;
  let hours = Number(match[1]);
  if (match[3]) hours = (hours % 12) + (match[3] === "pm" ? 12 : 0);
  const minutes = hours * 60 + Number(match[2] ?? 0);
  return minutes <= DAY_END ? minutes : null;
}

function readStops(text: string): StopFilter[] {
  if (/non-?\s?stop|direct/.test(text)) return ["0"];
  if (/\b(1|one)[ -]stop/.test(text)) return ["1"];
  if (/\b(2|two)\+?[ -]stops?/.test(text)) return ["2+"];
  return [];
}

/**
 * Turns a sentence such as "Nonstop flights under ₦1.5 million" into filters.
 * `awayCity` is where the return flight leaves from. Returns null when nothing
 * in the sentence is understood.
 */
export function readSmartFilters(
  sentence: string,
  awayCity: string,
): Partial<Filters> | null {
  const text = sentence.toLowerCase();
  const found: Partial<Filters> = {};

  const stops = readStops(text);
  if (stops.length > 0) found.stops = stops;

  const maxPrice = readPrice(text);
  if (maxPrice !== null) found.maxPrice = maxPrice;

  const after = readTime(text, "after");
  const before = readTime(text, "before");
  if (after !== null || before !== null) {
    const isReturn = new RegExp(
      `return|(leav\\w*|from) ${awayCity.toLowerCase()}`,
    ).test(text);
    found[isReturn ? "returnTime" : "outboundTime"] = [
      after ?? 0,
      before ?? DAY_END,
    ];
  }

  const airlines = (Object.keys(AIRLINE_NAMES) as AirlineId[]).filter((id) =>
    text.includes(AIRLINE_NAMES[id].toLowerCase().replace(" airlines", "")),
  );
  if (airlines.length > 0) found.airlines = airlines;

  if (/wi-?\s?fi/.test(text)) found.wifi = true;
  if (/checked bag/.test(text)) found.checkedBag = true;

  return Object.keys(found).length > 0 ? found : null;
}
