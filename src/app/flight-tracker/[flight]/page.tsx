import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SiteHeader } from "@/components/site-header";
import {
  FlightTracker,
  LoadingTracker,
} from "@/features/tracker/components/flight-tracker";
import { getTrackedFlight, readNow } from "@/features/tracker/data/get-flights";

export const metadata: Metadata = { title: "Flight Tracker" };

type Params = Pick<PageProps<"/flight-tracker/[flight]">, "params">;

async function FoundFlight({ params }: Params) {
  const flight = await getTrackedFlight((await params).flight);
  if (!flight) notFound();
  return <FlightTracker flight={flight} now={await readNow()} />;
}

/** Fills the window on a large screen, so only the panel scrolls. */
export default function TrackedFlightPage({
  params,
}: PageProps<"/flight-tracker/[flight]">) {
  return (
    <div className="flex min-h-dvh flex-col bg-white lg:h-dvh">
      <SiteHeader section="Flight Tracker" />
      <Suspense fallback={<LoadingTracker />}>
        <FoundFlight params={params} />
      </Suspense>
    </div>
  );
}
