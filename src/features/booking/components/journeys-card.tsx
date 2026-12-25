"use client";

import { Panel, panelCard } from "@/components/panel";
import { JourneySummary } from "@/features/flights/components/journey-summary";
import type { Offer } from "@/features/flights/types";
import { useTripNote } from "./price-overview";

interface JourneysCardProps {
  title: string;
  offer: Offer;
  compact?: boolean;
}

/** The flight out and the flight back. */
export function JourneysCard({ title, offer, compact }: JourneysCardProps) {
  return (
    <Panel title={title} note={useTripNote()}>
      <div className="flex flex-col gap-[3px]">
        {[offer.outbound, offer.inbound].map((journey, index) => (
          <div key={index} className={`${panelCard} px-3 py-2.5`}>
            <h3 className="sr-only">{index === 0 ? "Departure" : "Return"}</h3>
            <JourneySummary journey={journey} compact={compact} />
          </div>
        ))}
      </div>
    </Panel>
  );
}
