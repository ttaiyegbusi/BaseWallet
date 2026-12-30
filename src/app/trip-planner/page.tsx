import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { HomeScene } from "@/features/search/components/home-scene";
import { TripStart } from "@/features/trips/components/trip-start";

export const metadata: Metadata = {
  title: "Trip Planner",
  description: "Describe your trip and get a day-by-day plan with flights.",
};

export default function TripPlannerPage() {
  return (
    <div className="min-h-dvh bg-white">
      <SiteHeader section="Trip Planner" />
      <HomeScene>
        <main className="px-3 pt-16 md:pt-[106px]">
          <div className="trip-title">
            <h1 className="text-center font-heading text-[44px] leading-[0.92] font-extrabold tracking-[-0.03em] text-title sm:text-[72px]">
              Where should
              <br /> we take you?
            </h1>
            <p className="mt-4 mb-10 text-center text-base text-body sm:text-lg md:mb-14">
              Tell us about your trip and AI plans it for you, flights included.
            </p>
          </div>
          <TripStart />
        </main>
      </HomeScene>
    </div>
  );
}
