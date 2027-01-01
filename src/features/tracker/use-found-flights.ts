import { useEffect, useState } from "react";
import type { TrackedFlight } from "./types";

type Found = TrackedFlight[] | "failed";

/**
 * Flights for a search. The last ones stay while the next ones load, so the
 * list doesn't blink with every letter.
 */
export function useFoundFlights(href: string | null): {
  found: Found | null;
  /** When they were found, in milliseconds. */
  foundAt: number;
  isLoading: boolean;
} {
  const [answer, setAnswer] = useState<{
    href: string;
    found: Found;
    foundAt: number;
  } | null>(null);

  useEffect(() => {
    if (!href) return;
    const request = new AbortController();
    fetch(href, { signal: request.signal })
      .then(async (response): Promise<Found> => {
        if (!response.ok) throw new Error(`Flights: ${response.status}`);
        return response.json();
      })
      .catch((): Found => "failed")
      .then((found) => {
        if (!request.signal.aborted)
          setAnswer({ href, found, foundAt: Date.now() });
      });
    return () => request.abort();
  }, [href]);

  if (!href) return { found: null, foundAt: 0, isLoading: false };
  return {
    found: answer?.found ?? null,
    foundAt: answer?.foundAt ?? 0,
    isLoading: answer?.href !== href,
  };
}
