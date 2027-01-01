"use client";

import { type ReactNode, useEffect, useState } from "react";
import { useArrival, useMoveBack } from "@/features/trips/move";
import { progressAt } from "../progress";
import type { TrackedFlight } from "../types";
import "../tracker.css";
import { FlightMap } from "./flight-map";
import { TrackerPanel } from "./tracker-panel";

/** Starts with the server's time, so both draw the same page. */
function useNow(start: number): number {
  const [now, setNow] = useState(start);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

interface LayoutProps {
  map?: ReactNode;
  /** The panel waits for the map to open. */
  hasPanel: boolean;
  children: ReactNode;
}

/** The map, with the panel over its left side, or over its foot on a phone. */
function Layout({ map, hasPanel, children }: LayoutProps) {
  useArrival();
  useMoveBack("/flight-tracker");
  return (
    <main className="relative flex-1 lg:min-h-0">
      {/* The same sky as the search page, so the globe rises into it. */}
      <div className="tracker-map sticky top-0 isolate h-[calc(100dvh-68px)] overflow-hidden rounded-t-[40px] bg-white lg:absolute lg:inset-0 lg:h-auto">
        <div className="absolute inset-x-0 top-0 h-[310px] bg-linear-to-b from-[#afd4fb] via-[#cee5fd] via-50% to-white" />
        {map}
      </div>
      <div
        data-shown={hasPanel || undefined}
        className="tracker-panel relative z-10 max-lg:-mt-[calc((100dvh-68px)*0.46)] lg:absolute lg:inset-y-4 lg:left-4 lg:w-[400px]"
      >
        {children}
      </div>
    </main>
  );
}

interface FlightTrackerProps {
  flight: TrackedFlight;
  /** When the server answered, in milliseconds. */
  now: number;
}

export function FlightTracker({ flight, now: start }: FlightTrackerProps) {
  const now = useNow(start);
  const [hasPanel, setHasPanel] = useState(false);
  // The map opens again when the user comes back to the page.
  useEffect(() => () => setHasPanel(false), []);
  const progress = progressAt(flight, now);
  return (
    <Layout
      hasPanel={hasPanel}
      map={
        <FlightMap
          flight={flight}
          progress={progress}
          now={now}
          onOpened={() => setHasPanel(true)}
        />
      }
    >
      <TrackerPanel flight={flight} progress={progress} />
    </Layout>
  );
}

/** Only the sky, until the flight is there. */
export function LoadingTracker() {
  return (
    <Layout hasPanel={false}>
      <p role="status" className="sr-only">
        Looking for your flight
      </p>
    </Layout>
  );
}
