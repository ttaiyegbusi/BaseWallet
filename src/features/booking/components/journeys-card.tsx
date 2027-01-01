import { Panel, panelCard } from "@/components/panel";
import { AirlineLogo } from "@/features/flights/components/airline-logo";
import { JourneySummary } from "@/features/flights/components/journey-summary";
import { flightName } from "@/features/flights/search";
import type { Offer } from "@/features/flights/types";
import { tripNote } from "./price-overview";

interface JourneysCardProps {
  title: string;
  offer: Offer;
  compact?: boolean;
}

/** Every flight in the trip. */
export function JourneysCard({ title, offer, compact }: JourneysCardProps) {
  return (
    <div data-step="flight">
      <Panel
        title={
          <span className="flex items-center gap-2">
            <AirlineLogo airline={offer.airline} className="size-5" />
            {title}
          </span>
        }
        note={tripNote(offer)}
      >
        <div className="flex flex-col gap-[3px]">
          {offer.journeys.map((journey, index) => (
            <div
              key={index}
              data-step-journey={index}
              className={`${panelCard} px-3 py-2.5`}
            >
              <h3 className="sr-only">{flightName(offer.search, index)}</h3>
              <JourneySummary journey={journey} compact={compact} />
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
