import { Clock, PlaneLanding, PlaneTakeoff } from "lucide-react";
import { Panel, panelCard } from "@/components/panel";
import { firstLeg, journeyMinutes, routeTitle } from "../journey";
import { flightName, tripType } from "../search";
import { formatDate, formatDuration } from "../time";
import type { Journey, Offer } from "../types";
import { JourneyTimeline } from "./journey-timeline";

/** The date, route and length of one direction. */
export function JourneyHeading({
  journey,
  isReturn,
  name = isReturn ? "Return" : "Departure",
}: {
  journey: Journey;
  isReturn: boolean;
  name?: string;
}) {
  const Icon = isReturn ? PlaneLanding : PlaneTakeoff;
  return (
    <h4 className="mb-4 flex flex-wrap items-center gap-y-1.5 font-medium [&>*+*]:ml-2.5">
      <span className="flex items-center gap-1 rounded-full bg-done-soft px-2 py-0.5 text-[13px] text-done">
        <Icon aria-hidden="true" className="size-3.5" />
        {name}
      </span>
      <span>{formatDate(firstLeg(journey).departs).replace(" ", ", ")}</span>
      <span className="border-l border-line-strong pl-2.5">
        {routeTitle(journey)}
      </span>
      <span className="flex items-center gap-1 border-l border-line-strong pl-2.5">
        <Clock aria-hidden="true" className="size-3.5" />
        {formatDuration(journeyMinutes(journey))}
      </span>
    </h4>
  );
}

/** Every flight in the trip, in full. */
export function Itinerary({ offer }: { offer: Offer }) {
  return (
    <Panel title="Itinerary" collapsible>
      <div className={`${panelCard} p-3`}>
        <h3 className="mb-4 font-semibold">Trip Details</h3>
        {offer.journeys.map((journey, index) => (
          <div
            key={index}
            className="not-first-of-type:mt-5 not-first-of-type:border-t not-first-of-type:border-line not-first-of-type:pt-5"
          >
            <JourneyHeading
              journey={journey}
              isReturn={index === 1 && tripType(offer.search) === "return"}
              name={flightName(offer.search, index)}
            />
            <JourneyTimeline journey={journey} cabin={offer.cabin} />
          </div>
        ))}
      </div>
    </Panel>
  );
}
