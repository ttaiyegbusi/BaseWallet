import { useEffect, useState } from "react";
import { writeSearch } from "@/features/flights/search";
import type { Offer } from "@/features/flights/types";
import type { FlightDay } from "./flight-choices";
import type { TripBrief, TripChat } from "./types";

/** Answers already here, so coming back to a plan doesn't search again. */
const loaded = new Map<string, unknown>();
const loading = new Map<string, Promise<unknown>>();

async function request(href: string): Promise<unknown> {
  const response = await fetch(href);
  if (!response.ok) throw new Error(`Flights answered ${response.status}`);
  const found: unknown = await response.json();
  loaded.set(href, found);
  return found;
}

/** Asks once, however many places want the same flights. */
function load<Found>(href: string): Promise<Found> {
  let answer = loading.get(href);
  if (!answer) {
    answer = request(href).finally(() => loading.delete(href));
    loading.set(href, answer);
  }
  return answer as Promise<Found>;
}

type Answer<Found> = { found: Found } | "failed";

/** The answer, null while it loads, or "failed". */
function useAnswer<Found>(href: string | null): Answer<Found> | null {
  const [answer, setAnswer] = useState<{
    href: string;
    answer: Answer<Found>;
  } | null>(null);

  useEffect(() => {
    if (!href || loaded.has(href)) return;
    let isCurrent = true;
    load<Found>(href)
      .then(
        (found) => ({ found }),
        () => "failed" as const,
      )
      .then((answer) => isCurrent && setAnswer({ href, answer }));
    return () => {
      isCurrent = false;
    };
  }, [href]);

  if (!href) return null;
  if (loaded.has(href)) return { found: loaded.get(href) as Found };
  return answer?.href === href ? answer.answer : null;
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

/** The planner's pick for a trip. It is null when there are no flights. */
export const useTripFlights = (href: string | null) =>
  useAnswer<Offer | null>(href);

/** Whether these flights were found before the page opened. */
export const wasFound = (href: string): boolean => loaded.has(href);

/** The flights in the trip now: the user's choice, or the planner's pick. */
export function useTripOffer({ flight, brief, isPlanned }: TripChat) {
  const answer = useTripFlights(
    isPlanned && !flight ? flightsHref(brief) : null,
  );
  return flight ?? (answer && answer !== "failed" ? answer.found : null);
}

/** Where to get the other flights for a trip, and those on days around it. */
function flightDaysHref(offer: Offer, { days, back }: TripBrief): string {
  const { flights } = offer.search;
  const search = writeSearch({
    ...offer.search,
    // Without a fixed day to fly back, the length of the trip decides.
    flights: back ? flights : flights.slice(0, 1),
  });
  return `/api/trip-flights/days?q=${search}&days=${days}`;
}

export const useFlightDays = (offer: Offer, brief: TripBrief) =>
  useAnswer<FlightDay[]>(flightDaysHref(offer, brief));

export const loadFlightDays = (
  offer: Offer,
  brief: TripBrief,
): Promise<FlightDay[]> => load(flightDaysHref(offer, brief));
