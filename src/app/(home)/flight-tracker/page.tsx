import type { Metadata } from "next";
import { Suspense } from "react";
import { FlyingNow } from "@/features/tracker/components/flying-now";
import { TrackerStart } from "@/features/tracker/components/tracker-start";

export const metadata: Metadata = {
  title: "Flight Tracker",
  description: "Follow a flight on the map, from the gate to the landing.",
};

export default function FlightTrackerPage() {
  return (
    <main className="home-page px-3 pt-16 md:pt-[106px]">
      <div className="trip-title">
        <h1 className="text-center font-heading text-[44px] leading-[0.92] font-extrabold tracking-[-0.03em] text-title sm:text-[72px]">
          Where&apos;s your
          <br /> flight now?
        </h1>
        <p className="mt-4 mb-10 text-center text-base text-body sm:text-lg md:mb-14">
          Follow any flight on the map, from the gate to the landing.
        </p>
      </div>
      <TrackerStart>
        <Suspense>
          <FlyingNow />
        </Suspense>
      </TrackerStart>
    </main>
  );
}
