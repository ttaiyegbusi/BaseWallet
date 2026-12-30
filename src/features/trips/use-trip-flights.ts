import { useEffect, useState } from "react";
import { writeSearch } from "@/features/flights/search";
import type { Offer } from "@/features/flights/types";
import type { TripBrief } from "./types";

type Answer = { offer: Offer | null } | "failed";

/** Flights already found, so coming back to a plan doesn't search again. */
const loaded = new Map<string, Answer>();

async function load(href: string): Promise<Answer> {
  const response = await fetch(href);
  if (!response.ok) throw new Error(`Flights answered ${response.status}`);
  const answer = { offer: (await response.json()) as Offer | null };
  loaded.set(href, answer);
  return answer;
}

/** Where to get the flights for a finished brief. */
export function flightsHref(brief: TripBrief): string | null {
  const { to, from, when, days, back, group } = brief;
  if (!to || !from || !when || !days || !group) return null;
  const search = writeSearch({
    flights: [
      { from, to, date: when },
      ...(back ? [{ from: to, to: from, date: back }] : []),
    ],
    cabin: "economy",
    group,
    checkedBags: 0,
  });
  return `/api/trip-flights?q=${search}&days=${days}`;
}

/** The flights, null while they load, or "failed". */
export function useTripFlights(href: string): Answer | null {
  const [answer, setAnswer] = useState<{ href: string; found: Answer } | null>(
    null,
  );

  useEffect(() => {
    if (loaded.has(href)) return;
    let isCurrent = true;
    load(href)
      .catch(() => "failed" as const)
      .then((found) => isCurrent && setAnswer({ href, found }));
    return () => {
      isCurrent = false;
    };
  }, [href]);

  return loaded.get(href) ?? (answer?.href === href ? answer.found : null);
}

/** Whether these flights were found before the page opened. */
export const wasFound = (href: string): boolean => loaded.has(href);
