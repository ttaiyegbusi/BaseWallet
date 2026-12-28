import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { Fragment, useId } from "react";
import { panelCard } from "@/components/panel";
import { formatNaira } from "@/lib/format-naira";
import { airlineName, farePrice } from "../journey";
import { flightName, tripType } from "../search";
import type { Offer } from "../types";
import { AirlineLogo } from "./airline-logo";
import { Bags } from "./bags";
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
  const isMultiCity = tripType(offer.search) === "multi-city";
  // The way back of a return trip waits in the details.
  const shown = isMultiCity ? offer.journeys : offer.journeys.slice(0, 1);

  return (
    <article className="rounded-2xl border border-panel-line bg-panel p-0.5 text-sm">
      <div className="flex min-h-[34px] flex-wrap items-center justify-between gap-x-3 px-3 py-1">
        <h3 className="font-medium">{name}</h3>
        <div className="flex items-center gap-1.5 text-[13px] text-body">
          <Bags cabinBagKg={offer.cabinBagKg} checkedBag={offer.checkedBag} />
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
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          {shown.map((journey, index) => (
            <JourneySummary key={index} journey={journey} />
          ))}
        </div>
      </div>

      {isOpen && (
        <div id={detailsId} className={`${panelCard} mt-0.5 p-3`}>
          {offer.journeys.map((journey, index) => (
            <Fragment key={index}>
              <h4
                className={`font-semibold ${index === 0 ? "mb-4" : "mt-4 mb-3 border-t border-line pt-3"}`}
              >
                {index === 0 && !isMultiCity
                  ? "Trip Details"
                  : flightName(offer.search, index)}
              </h4>
              {shown.includes(journey) ? (
                <JourneyTimeline journey={journey} cabin={offer.cabin} />
              ) : (
                <JourneySummary journey={journey} />
              )}
            </Fragment>
          ))}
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
