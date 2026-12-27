import { TriangleAlert } from "lucide-react";
import { firstLeg, lastLeg, stopAirports } from "@/features/flights/journey";
import { AIRPORTS } from "@/features/flights/places";
import type { Journey } from "@/features/flights/types";

export function BeforeYouFly({ journey }: { journey: Journey }) {
  const rules = [
    `${AIRPORTS[lastLeg(journey).to].country} entry`,
    ...stopAirports(journey).map(
      (airport) => `${AIRPORTS[airport].country} transit`,
    ),
  ].join(" and ");

  return (
    <section className="flex gap-2 rounded-2xl bg-notice-soft p-3 text-sm text-notice-text">
      <TriangleAlert
        aria-hidden="true"
        className="mt-0.5 size-4 shrink-0 text-notice"
      />
      <div>
        <h2 className="font-medium">Before you fly</h2>
        <p className="mt-1 leading-5">
          Check-in opens 24 hours before departure. Arrive at{" "}
          {AIRPORTS[firstLeg(journey).from].city} airport 3 hours early. Check{" "}
          {rules} rules for every passenger.
        </p>
      </div>
    </section>
  );
}
