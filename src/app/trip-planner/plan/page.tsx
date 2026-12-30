import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteHeader } from "@/components/site-header";
import { TripWorkspace } from "@/features/trips/components/trip-workspace";

export const metadata: Metadata = { title: "Your trip" };

/** Fills the window, so the chat and the plan scroll on their own. */
export default function TripPlanPage() {
  return (
    <div className="flex h-dvh flex-col">
      <SiteHeader section="Trip Planner" />
      <Suspense>
        <TripWorkspace />
      </Suspense>
    </div>
  );
}
