"use client";

import { useSearchParams } from "next/navigation";
import {
  type ReactNode,
  Suspense,
  useCallback,
  useEffect,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { useBookingDraft } from "@/features/booking/draft-provider";
import { StepArrival } from "@/features/booking/steps/step-move";
import { readFlexibleSearch } from "../search";
import type { FlightSearch } from "../types";
import { ResultsHeader } from "./results-header";
import { ResultsSkeleton } from "./results-skeleton";
import { SearchProgress } from "./search-progress";
import { TripBar, TripBarSkeleton } from "./trip-bar";

interface LoadingPageProps {
  search: FlightSearch | null;
  children?: ReactNode;
}

/** The results page before the flights are here. */
export function LoadingPage({ search, children }: LoadingPageProps) {
  return (
    <>
      <ResultsHeader search={search} />
      <main className="relative mx-auto mt-3 max-w-[985px] px-2 pb-20">
        {search ? <TripBar search={search} /> : <TripBarSkeleton />}
        {children}
        <ResultsSkeleton search={search} />
      </main>
    </>
  );
}

/** Sits beside something that loads, and calls back once both can be shown. */
function WhenLoaded({ onLoaded }: { onLoaded: () => void }) {
  useEffect(onLoaded, [onLoaded]);
  return null;
}

/** Fades from one state of the page to the next, where the browser can. */
function fadeTo(change: () => void) {
  const isStill = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (isStill || !document.startViewTransition) change();
  else document.startViewTransition(() => flushSync(change));
}

interface LoaderProps {
  /** The search as written in the address. */
  text: string;
  children: ReactNode;
}

function Loader({ text, children }: LoaderProps) {
  const { draft, updateDraft } = useBookingDraft();
  const [isReady, setIsReady] = useState(false);
  // Going back to flights that were already found doesn't search again.
  const wasShown = draft.shownSearches.includes(text);
  const isLoading = !wasShown || !isReady;

  const handleLoaded = useCallback(() => setIsReady(true), []);
  const handleDone = useCallback(
    () =>
      fadeTo(() =>
        updateDraft(({ shownSearches }) => ({
          shownSearches: [...shownSearches, text],
        })),
      ),
    [text, updateDraft],
  );

  return (
    <>
      {isLoading && (
        <LoadingPage search={readFlexibleSearch(text)}>
          <SearchProgress isReady={isReady} onDone={handleDone} />
        </LoadingPage>
      )}
      <div hidden={isLoading}>
        {!isLoading && <StepArrival />}
        <Suspense fallback={null}>
          {children}
          <WhenLoaded onLoaded={handleLoaded} />
        </Suspense>
      </div>
    </>
  );
}

/** Shows the loading page until the flights inside it are ready. */
export function SearchLoader({ children }: { children: ReactNode }) {
  const text = useSearchParams().get("q") ?? "";
  return (
    <Loader key={text} text={text}>
      {children}
    </Loader>
  );
}
