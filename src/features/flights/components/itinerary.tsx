import { Clock, PlaneLanding, PlaneTakeoff } from "lucide-react";
import { Panel, panelCard } from "@/components/panel";
import { firstLeg, journeyMinutes, routeTitle } from "../journey";
import { formatDate, formatDuration } from "../time";
import type { Journey, Offer } from "../types";
import { JourneyTimeline } from "./journey-timeline";

/** The date, route and length of one direction. */
export function JourneyHeading({
  journey,
  isReturn,
}: {
  journey: Journey;
  isReturn: boolean;
}) {
  const Icon = isReturn ? PlaneLanding : PlaneTakeoff;
  return (
    <h4 className="mb-4 flex flex-wrap items-center gap-y-1.5 font-medium [&>*+*]:ml-2.5">
      <span className="flex items-center gap-1 rounded-full bg-done-soft px-2 py-0.5 text-[13px] text-done">
        <Icon aria-hidden="true" className="size-3.5" />
        {isReturn ? "Return" : "Departure"}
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

/** The full trip, out and back. */
export function Itinerary({ offer }: { offer: Offer }) {
  return (
    <Panel title="Itinerary" collapsible>
      <div className={`${panelCard} p-3`}>
        <h3 className="mb-4 font-semibold">Trip Details</h3>
        <JourneyHeading journey={offer.outbound} isReturn={false} />
        <JourneyTimeline journey={offer.outbound} cabin={offer.cabin} />
        <div className="mt-5 border-t border-line pt-5">
          <JourneyHeading journey={offer.inbound} isReturn />
          <JourneyTimeline journey={offer.inbound} cabin={offer.cabin} />
        </div>
      </div>
    </Panel>
  );
}
