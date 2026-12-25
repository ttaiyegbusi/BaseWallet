import { ChevronDown, Luggage } from "lucide-react";
import Link from "next/link";
import { useId } from "react";
import { panelCard } from "@/components/panel";
import { formatNaira } from "@/lib/format-naira";
import { airlineName, farePrice } from "../journey";
import type { Offer } from "../types";
import { AirlineLogo } from "./airline-logo";
import { CabinBagIcon } from "./cabin-bag-icon";
import { JourneySummary } from "./journey-summary";
import { JourneyTimeline } from "./journey-timeline";

interface OfferCardProps {
  offer: Offer;
  isOpen: boolean;
  onToggle: () => void;
}

export function OfferCard({ offer, isOpen, onToggle }: OfferCardProps) {
  const detailsId = useId();
  const name = airlineName(offer);

  return (
    <article className="rounded-2xl border border-panel-line bg-panel p-0.5 text-sm">
      <div className="flex min-h-[34px] flex-wrap items-center justify-between gap-x-3 px-3 py-1">
        <h3 className="font-medium">{name}</h3>
        <div className="flex items-center gap-1.5 text-[13px] text-body">
          <span className="flex items-center gap-1">
            <span className="sr-only">Cabin bag</span>
            {offer.cabinBagKg}kg
            <CabinBagIcon className="size-4" />
          </span>
          {offer.checkedBag && (
            <span className="flex items-center gap-1">
              <span className="sr-only">Checked bags</span>
              {offer.checkedBag.kg}kg
              <Luggage aria-hidden="true" className="size-4" />
            </span>
          )}
          <span aria-hidden="true" className="mx-1.5 h-3 w-px bg-line-strong" />
          <Link
            href={`/booking/${offer.reference}/details`}
            className="text-sm font-medium text-brand-text hover:underline"
          >
            View fare · {formatNaira(farePrice(offer))}
            <span className="sr-only"> with {name}</span>
          </Link>
        </div>
      </div>

      <div
        className={`${panelCard} flex items-center gap-3 px-3 py-2.5 sm:gap-9`}
      >
        <AirlineLogo airline={offer.airline} className="size-9 shrink-0" />
        <JourneySummary journey={offer.outbound} />
      </div>

      {isOpen && (
        <div id={detailsId} className={`${panelCard} mt-0.5 p-3`}>
          <h4 className="mb-4 font-semibold">Trip Details</h4>
          <JourneyTimeline journey={offer.outbound} cabin={offer.cabin} />
          <h4 className="mt-4 mb-3 border-t border-line pt-3 font-semibold">
            Return
          </h4>
          <JourneySummary journey={offer.inbound} />
        </div>
      )}

      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={isOpen ? detailsId : undefined}
        onClick={onToggle}
        className="flex h-[34px] w-full items-center justify-center gap-2 text-brand-text"
      >
        {isOpen ? "View less details" : "View more details"}
        <span className="sr-only"> for {name}</span>
        <ChevronDown
          aria-hidden="true"
          className={`size-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </button>
    </article>
  );
}
