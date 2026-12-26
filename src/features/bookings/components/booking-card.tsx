import { ChevronRight, PlaneTakeoff } from "lucide-react";
import Link from "next/link";
import { panelCard } from "@/components/panel";
import { AirlineLogo } from "@/features/flights/components/airline-logo";
import { Bags } from "@/features/flights/components/bags";
import { JourneySummary } from "@/features/flights/components/journey-summary";
import { firstLeg } from "@/features/flights/journey";
import { AIRLINE_NAMES } from "@/features/flights/places";
import {
  dateParts,
  formatDayOrdinal,
  formatTime,
} from "@/features/flights/time";
import { groupSummary } from "@/features/travellers/format";
import { bookingHref, bookingTitle } from "../bookings";
import type { Booking } from "../types";
import { StatusBadge } from "./status-badge";

/** What the user needs on the day, and what they can do next. */
function TravelDay({ booking }: { booking: Booking }) {
  const facts = [
    { name: "Terminal", value: firstLeg(booking.journey).fromTerminal },
    { name: "Gate", value: booking.gate ?? "Not yet known" },
    { name: "Boarding", value: formatTime(booking.boards) },
    { name: "Passengers", value: groupSummary(booking.passengers) },
  ];
  return (
    <div
      className={`${panelCard} mt-1 flex flex-wrap items-center justify-between gap-4 p-3`}
    >
      <dl className="grid grid-cols-2 gap-x-10 gap-y-3 sm:flex">
        {facts.map(({ name, value }) => (
          <div key={name}>
            <dt className="text-body">{name}</dt>
            <dd className="mt-1 font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      {/* Kept above the link that covers the card. */}
      <div className="relative z-10 flex gap-1 font-medium max-sm:w-full">
        <Link
          href={bookingHref(booking)}
          className="flex h-10 items-center justify-center rounded-full border border-line px-6 text-brand-text transition-colors hover:bg-brand-faint max-sm:flex-1"
        >
          View Booking
        </Link>
        <button
          type="button"
          disabled
          title="Check-in isn't built yet"
          className="h-10 rounded-full bg-brand px-6 text-white max-sm:flex-1"
        >
          Check In
        </button>
      </div>
    </div>
  );
}

interface BookingCardProps {
  booking: Booking;
  /** Adds the gate, boarding time and buttons for the next flight. */
  isNext?: boolean;
}

export function BookingCard({ booking, isNext }: BookingCardProps) {
  const { airline, journey } = booking;
  const start = firstLeg(journey);
  const { day, month } = dateParts(start.departs);

  return (
    <article className="relative rounded-2xl border border-panel-line bg-panel p-0.5 text-sm shadow-[0_1px_2px_rgb(15_19_31/0.06)] transition-colors hover:border-brand-line">
      <div className="flex min-h-10 flex-wrap items-center justify-between gap-x-3 gap-y-1 py-1.5 pr-2.5 pl-3">
        <p className="flex items-center gap-2">
          <PlaneTakeoff aria-hidden="true" className="size-5 text-muted" />
          {AIRLINE_NAMES[airline]}
        </p>
        <div className="flex items-center gap-1.5 text-[13px] text-body">
          <Bags
            cabinBagKg={booking.cabinBagKg}
            checkedBag={booking.checkedBag}
            showCount
          />
          <span aria-hidden="true" className="mx-1 h-3 w-px bg-line-strong" />
          <StatusBadge status={booking.status} />
        </div>
      </div>

      <div className="flex gap-1">
        {/* The full date is next to the departure time. */}
        <div
          aria-hidden="true"
          className={`${panelCard} flex w-12 shrink-0 flex-col items-center justify-center sm:w-[82px]`}
        >
          <span className="text-[13px]">{month}</span>
          <span className="mt-0.5 text-base font-medium">
            {formatDayOrdinal(day)}
          </span>
        </div>
        <div
          className={`${panelCard} flex min-w-0 flex-1 flex-col gap-3 px-3 py-2.5 lg:min-h-[84px] lg:flex-row lg:items-center lg:gap-4 lg:pr-20`}
        >
          <div className="flex items-center gap-2 lg:w-[222px]">
            <AirlineLogo airline={airline} className="size-10 shrink-0" />
            <div className="min-w-0">
              <h3 className="font-medium">
                {/* Covers the whole card, so it opens from anywhere on it. */}
                <Link
                  href={bookingHref(booking)}
                  className="outline-none after:absolute after:inset-0 after:rounded-2xl after:outline-brand focus-visible:after:outline-3 focus-visible:after:outline-offset-2"
                >
                  {bookingTitle(booking)}
                </Link>
              </h3>
              <p className="mt-0.5 text-[13px] text-body">
                {start.flightNumber} · {booking.aircraft}
              </p>
            </div>
          </div>
          <JourneySummary journey={journey} aligned />
          {!isNext && (
            <ChevronRight
              aria-hidden="true"
              className="absolute top-4 right-4 size-4 text-body lg:top-1/2 lg:right-5 lg:-translate-y-1/2"
            />
          )}
        </div>
      </div>
      {isNext && <TravelDay booking={booking} />}
    </article>
  );
}
