"use client";

import { type ReactNode, useEffect, useState } from "react";
import { useArrival, useMoveBack } from "@/features/trips/move";
import { progressAt } from "../progress";
import type { TrackedFlight } from "../types";
import "../tracker.css";
import { FlightMap } from "./flight-map";
import { PanelCard, PanelTop, TrackerPanel } from "./tracker-panel";

/** Starts with the server's time, so both draw the same page. */
function useNow(start: number): number {
  const [now, setNow] = useState(start);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

/** The map, with the panel over its left side, or under it on a phone. */
function Layout({ map, children }: { map: ReactNode; children: ReactNode }) {
  useArrival();
  useMoveBack("/flight-tracker");
  return (
    <main className="relative flex-1 lg:mx-4 lg:mb-4 lg:min-h-0">
      <div className="tracker-map sticky top-0 isolate h-[48dvh] overflow-hidden rounded-t-[40px] lg:absolute lg:inset-0 lg:h-auto lg:rounded-[40px]">
        {map}
      </div>
      {children}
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
  const progress = progressAt(flight, now);
  return (
    <Layout
      map={
        <FlightMap
          flight={flight}
          phase={progress.phase}
          flown={progress.flown}
          now={now}
        />
      }
    >
      <TrackerPanel flight={flight} progress={progress} />
    </Layout>
  );
}

const bone = "overflow-hidden rounded-xl bg-canvas";
const shimmer = (
  <span className="block size-full animate-shimmer bg-linear-to-r from-transparent via-white to-transparent" />
);

/** The world and an empty panel, until the flight is there. */
export function LoadingTracker() {
  return (
    <Layout map={<FlightMap flight={null} phase={null} flown={0} now={0} />}>
      <PanelCard>
        <PanelTop />
        <p role="status" className="sr-only">
          Looking for your flight
        </p>
        {["h-10 w-3/4", "h-20", "h-16", "h-36", "h-28"].map((size) => (
          <div key={size} className={`mt-5 ${bone} ${size}`}>
            {shimmer}
          </div>
        ))}
      </PanelCard>
    </Layout>
  );
}
