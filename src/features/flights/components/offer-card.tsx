import { ChevronDown } from "lucide-react";
import { Fragment, useId } from "react";
import { panelCard } from "@/components/panel";
import { StepLink } from "@/features/booking/steps/step-link";
import { formatNaira } from "@/lib/format-naira";
import { airlineName, farePrice } from "../journey";
import { flightName, tripType } from "../search";
import type { Offer } from "../types";
import { AirlineLogo } from "./airline-logo";
import { Bags } from "./bags";
import { JourneySummary } from "./journey-summary";
import { JourneyTimeline } from "./journey-timeline";
import { OfferDetails } from "./offer-details";

const label =
  "col-start-1 row-start-1 transition-opacity duration-[250ms] ease-out";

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
    <article
      data-step="flight"
      data-step-for={offer.reference}
      className="card-lift rounded-2xl border border-panel-line bg-panel p-0.5 text-sm"
    >
      <div className="relative">
        <div className="flex min-h-[34px] flex-wrap items-center justify-between gap-x-3 px-3 py-1">
          <h3 className="font-medium">{name}</h3>
          <div className="flex items-center gap-1.5 text-[13px] text-body">
            <Bags cabinBagKg={offer.cabinBagKg} checkedBag={offer.checkedBag} />
            <span
              aria-hidden="true"
              className="mx-1.5 h-3 w-px bg-line-strong"
            />
            <StepLink
              href={`/booking/${offer.reference}/details`}
              // Covers the flight, so it opens from anywhere but its details.
              className="text-sm font-medium text-brand-text outline-none after:absolute after:inset-0 after:rounded-2xl after:outline-brand hover:underline focus-visible:after:outline-3"
            >
              View fare · {formatNaira(farePrice(offer))}
              <span className="sr-only"> with {name}</span>
            </StepLink>
          </div>
        </div>

        <div
          className={`${panelCard} flex items-center gap-3 px-3 py-2.5 sm:gap-9`}
        >
          <AirlineLogo airline={offer.airline} className="size-9 shrink-0" />
          <div className="flex min-w-0 flex-1 flex-col gap-4">
            {shown.map((journey, index) => (
              <div key={index} data-step-journey={index} className="flex">
                <JourneySummary journey={journey} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <OfferDetails id={detailsId} isOpen={isOpen}>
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
              <div data-step-journey={index} className="flex">
                <JourneySummary journey={journey} />
              </div>
            )}
          </Fragment>
        ))}
      </OfferDetails>

      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={isOpen ? detailsId : undefined}
        onClick={onToggle}
        className="flex h-[34px] w-full items-center justify-center gap-2 text-brand-text"
      >
        <span className="sr-only">
          {isOpen ? "View less details" : "View more details"} for {name}
        </span>
        {/* Both wordings share one spot and fade into each other. */}
        <span aria-hidden="true" className="grid text-center">
          <span className={`${label} ${isOpen ? "opacity-0" : ""}`}>
            View more details
          </span>
          <span className={`${label} ${isOpen ? "" : "opacity-0"}`}>
            View less details
          </span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`size-4 transition-transform duration-[420ms] ease-glide ${isOpen ? "rotate-180" : ""}`}
        />
      </button>
    </article>
  );
}
