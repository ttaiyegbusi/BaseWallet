import { AIRPORTS } from "@/features/flights/places";
import { groupTotal } from "@/features/flights/search";
import { formatDate, formatMonth, isMonth } from "@/features/flights/time";
import type { AirportCode, GroupSize } from "@/features/flights/types";
import type { Like, TripBrief } from "./types";

export const cityOf = (code: AirportCode): string => AIRPORTS[code].city;

const count = (number: number, one: string, many: string): string =>
  `${number} ${number === 1 ? one : many}`;

/** "a, b and c" */
export function joinWords(words: string[]): string {
  const last = words.at(-1) ?? "";
  return words.length > 1
    ? `${words.slice(0, -1).join(", ")} and ${last}`
    : last;
}

export const describeDays = (days: number): string =>
  count(days, "day", "days");
export const describeNights = (nights: number): string =>
  count(nights, "night", "nights");
export const describeTravellers = (group: GroupSize): string =>
  count(groupTotal(group), "traveller", "travellers");

/** "2 adults and 1 child" */
export function describeGroup({ adult, child, infant }: GroupSize): string {
  if (adult === 1 && child + infant === 0) return "Just you";
  return joinWords([
    count(adult, "adult", "adults"),
    ...(child ? [count(child, "child", "children")] : []),
    ...(infant ? [count(infant, "infant", "infants")] : []),
  ]);
}

/** "Mon 15 Feb", or "The cheapest day in February" */
export const describeWhen = (when: string): string =>
  isMonth(when) ? `The cheapest day in ${formatMonth(when)}` : formatDate(when);

export const LIKE_NAMES: Record<Like, string> = {
  food: "food",
  culture: "culture",
  nature: "nature",
  shopping: "shopping",
  relaxing: "time to relax",
};

/** "Food and nature" */
export function describeLikes(likes: Like[]): string {
  if (likes.length === 0) return "A bit of everything";
  const text = joinWords(likes.map((like) => LIKE_NAMES[like]));
  return text[0].toUpperCase() + text.slice(1);
}

/** "3 days in Marrakech" */
export const tripName = ({ to, days }: TripBrief): string =>
  to ? `${describeDays(days ?? 3)} in ${cityOf(to)}` : "Your trip";
