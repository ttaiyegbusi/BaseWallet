import { Clock, Luggage, Users } from "lucide-react";
import Link from "next/link";
import { type ReactNode, useState } from "react";
import { AirlineLogo } from "@/features/flights/components/airline-logo";
import { JourneySummary } from "@/features/flights/components/journey-summary";
import { JourneyTimeline } from "@/features/flights/components/journey-timeline";
import { airlineName, firstLeg, lastLeg } from "@/features/flights/journey";
import { formatDate, formatDateRange } from "@/features/flights/time";
import type { Journey, Offer } from "@/features/flights/types";
import { formatNaira } from "@/lib/format-naira";
import { cityOf, describeGroup, describeTravellers } from "../describe";
import { flightsTotal, longWaits, shortDuration } from "../flight-choices";

const TABS = ["Overview", "Flight there", "Flight back"] as const;
type Tab = (typeof TABS)[number];

const flightNumbers = ({ legs }: Journey): string =>
  legs.map(({ flightNumber }) => flightNumber).join(" + ");

function LongWaits({ offer }: { offer: Offer }) {
  const waits = longWaits(offer);
  if (waits.length === 0) return null;
  return (
    <div className="mt-4 flex gap-2.5 rounded-2xl bg-warn-soft px-4 py-3 text-warn-text">
      <Clock aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div>
        {waits.map(({ airport, minutes, isBack }) => (
          <p key={`${airport}-${isBack}`}>
            <span className="font-medium">
              Long wait of {shortDuration(minutes)}
            </span>{" "}
            in {cityOf(airport)} on the way {isBack ? "back" : "there"}
          </p>
        ))}
      </div>
    </div>
  );
}

function Fact({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <li className="flex items-start gap-3 py-3.5">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
        {icon}
      </span>
      <div>
        <h3 className="text-[13px] leading-4 text-body">{title}</h3>
        <p className="mt-1 font-medium">{children}</p>
      </div>
    </li>
  );
}

function Overview({ offer }: { offer: Offer }) {
  const { cabinBagKg, checkedBag, search } = offer;
  return (
    <>
      <div className="flex flex-col gap-2">
        {offer.journeys.map((journey, index) => (
          <section
            key={index}
            aria-label={TABS[index + 1]}
            className="rounded-2xl border border-line p-4"
          >
            <p className="mb-3 flex items-center gap-2.5 text-[13px] text-body">
              <AirlineLogo airline={offer.airline} className="size-7" />
              <span className="font-medium text-ink">{airlineName(offer)}</span>
              {flightNumbers(journey)}
            </p>
            <JourneySummary journey={journey} />
          </section>
        ))}
      </div>
      <ul className="mt-2 divide-y divide-line">
        <Fact
          title="Bags for each traveller"
          icon={<Luggage aria-hidden="true" className="size-[18px]" />}
        >
          {cabinBagKg}kg cabin bag
          {checkedBag
            ? `, ${checkedBag.count} checked bags of ${checkedBag.kg}kg`
            : ", no checked bag"}
        </Fact>
        <Fact
          title="Who's flying"
          icon={<Users aria-hidden="true" className="size-[18px]" />}
        >
          {describeGroup(search.group)}
        </Fact>
      </ul>
    </>
  );
}

function FullJourney({ offer, index }: { offer: Offer; index: 0 | 1 }) {
  const journey = offer.journeys[index];
  const { departs, from } = firstLeg(journey);
  const { arrives, to } = lastLeg(journey);
  return (
    <>
      <h3 className="text-lg font-semibold">
        {cityOf(from)} to {cityOf(to)}
      </h3>
      <p className="mt-0.5 mb-4 text-body">
        {departs.slice(0, 10) === arrives.slice(0, 10)
          ? formatDate(departs)
          : `${formatDate(departs)} to ${formatDate(arrives)}`}
      </p>
      <JourneyTimeline journey={journey} cabin={offer.cabin} />
    </>
  );
}

interface FlightDetailsProps {
  offer: Offer;
  onChange: () => void;
  onRemove: () => void;
}

/** Everything about the flights in the trip. */
export function FlightDetails({
  offer,
  onChange,
  onRemove,
}: FlightDetailsProps) {
  const [tab, setTab] = useState<Tab>("Overview");
  const [out, back] = offer.search.flights;
  const secondary =
    "h-11 rounded-full px-4 font-medium whitespace-nowrap transition-colors";

  return (
    <>
      <div className="relative min-h-0 flex-1 overflow-y-auto px-4 pb-6 sm:px-6">
        <p className="text-brand-text">
          Flights · {formatDateRange(out.date, back.date)}
        </p>
        <h2 className="mt-0.5 font-heading text-[28px] leading-9 font-extrabold tracking-[-0.02em] text-title">
          {cityOf(out.from)} to {cityOf(out.to)}
        </h2>
        <p className="mt-0.5 text-body">
          There and back with {airlineName(offer)} ·{" "}
          {describeTravellers(offer.search.group)}
        </p>
        <LongWaits offer={offer} />
        <div
          role="group"
          aria-label="Show"
          className="my-4 flex rounded-full bg-canvas p-1 font-medium"
        >
          {TABS.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={tab === name}
              onClick={() => setTab(name)}
              className="h-9 flex-1 rounded-full text-body transition-colors aria-pressed:bg-brand-soft aria-pressed:text-brand-text"
            >
              {name}
            </button>
          ))}
        </div>
        {tab === "Overview" ? (
          <Overview offer={offer} />
        ) : (
          <FullJourney offer={offer} index={tab === "Flight there" ? 0 : 1} />
        )}
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-2 gap-y-3 border-t border-line px-4 py-3 sm:px-6">
        <p className="text-[13px] text-body">
          <span className="block text-lg leading-6 font-semibold text-ink">
            {formatNaira(flightsTotal(offer))}
          </span>
          Both flights, for everyone
        </p>
        <div className="flex gap-2 max-sm:w-full max-sm:[&>*]:flex-1">
          <button
            type="button"
            onClick={onRemove}
            className={`${secondary} text-body hover:bg-canvas`}
          >
            Remove
          </button>
          <button
            type="button"
            onClick={onChange}
            className={`${secondary} bg-brand-soft text-brand-text hover:bg-brand-line`}
          >
            Change flight
          </button>
          <Link
            href={`/booking/${offer.reference}/details`}
            className="flex h-11 items-center justify-center rounded-full bg-brand px-4 font-medium whitespace-nowrap text-white"
          >
            Book flights
          </Link>
        </div>
      </div>
    </>
  );
}
