"use client";

import { BedDouble, ChevronRight, Plane, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { type ReactNode, useCallback, useState } from "react";
import { Panel, panelCard } from "@/components/panel";
import { tripTotal } from "@/features/booking/price";
import { AirlineLogo } from "@/features/flights/components/airline-logo";
import { JourneySummary } from "@/features/flights/components/journey-summary";
import { SearchProgress } from "@/features/flights/components/search-progress";
import { airlineName } from "@/features/flights/journey";
import { AIRPORTS } from "@/features/flights/places";
import { groupTotal } from "@/features/flights/search";
import {
  dateParts,
  formatDate,
  formatDateRange,
} from "@/features/flights/time";
import type { Offer } from "@/features/flights/types";
import { formatNaira } from "@/lib/format-naira";
import type { ChatAction } from "../chat";
import { GUIDES } from "../data/sample-guides";
import {
  cityOf,
  describeNights,
  describeTravellers,
  tripName,
} from "../describe";
import { moveWithin } from "../move";
import { landsAtNight, nightsThere, planDays } from "../plan";
import type { TripBrief, TripChat } from "../types";
import { flightsHref, useTripFlights, wasFound } from "../use-trip-flights";
import { ChooseStay } from "./choose-stay";
import { DayCard } from "./day-card";
import { RouteMap } from "./route-map";
import { TripCosts } from "./trip-costs";

const dayId = (day: number): string => `day-${day}`;

/** One stop on the line down the left of the plan. */
function Stop({
  id,
  marker,
  children,
}: {
  id?: string;
  marker: ReactNode;
  children: ReactNode;
}) {
  return (
    <li
      id={id}
      className="relative scroll-mt-2 pb-4 before:absolute before:top-9 before:bottom-0 before:left-4 before:w-px before:bg-brand-line last:pb-0 last:before:hidden max-sm:before:hidden sm:pl-12"
    >
      <span
        aria-hidden="true"
        className="absolute top-0.5 left-0 flex size-8 items-center justify-center rounded-full bg-brand-soft text-sm font-medium text-brand-text max-sm:hidden"
      >
        {marker}
      </span>
      {children}
    </li>
  );
}

interface FlightCardProps {
  offer: Offer;
  index: 0 | 1;
  onOpen: () => void;
}

function FlightCard({ offer, index, onOpen }: FlightCardProps) {
  const { from, to } = offer.search.flights[index];
  return (
    <Panel
      title={`${cityOf(from)} to ${cityOf(to)}`}
      note={
        <span className="flex items-center font-medium text-brand-text">
          View or change
          <ChevronRight aria-hidden="true" className="size-4" />
        </span>
      }
    >
      {/* The button covers the whole card, title bar included. */}
      <button
        type="button"
        aria-label={`View or change your flight from ${cityOf(from)} to ${cityOf(to)} with ${airlineName(offer)}`}
        onClick={onOpen}
        className="absolute inset-0 rounded-2xl"
      />
      <div
        className={`${panelCard} flex items-center gap-3 px-3 py-2.5 sm:gap-6`}
      >
        <AirlineLogo
          airline={offer.airline}
          className="size-9 shrink-0 max-sm:hidden"
        />
        <JourneySummary journey={offer.journeys[index]} />
      </div>
    </Panel>
  );
}

function DateStrip({ days }: { days: { number: number; date: string }[] }) {
  return (
    <nav aria-label="Days" className="mt-3 flex flex-wrap gap-2">
      {days.map(({ number, date }) => {
        const { weekday, day, month } = dateParts(date);
        return (
          <button
            key={date}
            type="button"
            onClick={() =>
              document.getElementById(dayId(number))?.scrollIntoView({
                behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                  ? "auto"
                  : "smooth",
              })
            }
            className="min-w-[76px] flex-1 rounded-2xl bg-white px-3 py-2 text-center text-sm transition-colors hover:bg-brand-soft"
          >
            <span className="block text-xs text-muted">Day {number}</span>
            <span className="mt-0.5 block font-medium whitespace-nowrap">
              {weekday} {day} {month}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

/** Stands in for the flights after the user took them out. */
function NoFlight({ onAdd }: { onAdd: () => void }) {
  return (
    <button
      type="button"
      onClick={onAdd}
      className="flex w-full items-center gap-3 rounded-2xl border border-dashed border-brand-line bg-white px-4 py-3 text-left text-sm transition-colors hover:bg-brand-faint"
    >
      <span className="flex-1">
        <span className="block font-medium">Add the flights back</span>
        <span className="mt-0.5 block text-[13px] text-body">
          You took them out. Your days stay as they are.
        </span>
      </span>
      <Plus aria-hidden="true" className="size-5 text-brand-text" />
    </button>
  );
}

const mainButton =
  "flex h-11 items-center justify-center rounded-full bg-brand px-5 text-sm font-medium whitespace-nowrap text-white";

interface FoundPlanProps {
  chat: TripChat;
  offer: Offer;
  dispatch: (action: ChatAction) => void;
  onOpenFlight: () => void;
}

function FoundPlan({ chat, offer, dispatch, onOpenFlight }: FoundPlanProps) {
  const [isChoosingStay, setIsChoosingStay] = useState(false);
  const { brief, swaps, hasNoFlight } = chat;
  const to = brief.to!;
  const guide = GUIDES[to];
  const days = planDays(offer, guide, brief.likes ?? [], swaps);
  const stay = guide.stays.find(({ name }) => name === chat.stay) ?? null;
  const dates = formatDateRange(days[0].date, days.at(-1)!.date);
  const nights = describeNights(nightsThere(offer));

  const flightStop = (index: 0 | 1) => (
    <Stop marker={<Plane className="size-4" />}>
      {hasNoFlight ? (
        <NoFlight onAdd={() => dispatch({ type: "addFlight" })} />
      ) : (
        <FlightCard offer={offer} index={index} onOpen={onOpenFlight} />
      )}
    </Stop>
  );

  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto px-3 pt-4 pb-8 lg:px-1">
        <div className="mx-auto max-w-[720px]">
          <h1 className="font-heading text-[32px] leading-10 font-extrabold tracking-[-0.02em] text-title">
            {tripName({ ...brief, days: days.length })}
          </h1>
          <p className="mt-1 mb-4 text-sm text-body">
            {dates} · {describeTravellers(offer.search.group)} · From{" "}
            {cityOf(offer.search.flights[0].from)}
          </p>
          <RouteMap from={offer.search.flights[0].from} to={to} />
          <DateStrip days={days} />

          <ol className="mt-6">
            {flightStop(0)}
            <Stop marker={<BedDouble className="size-4" />}>
              <section className="overflow-hidden rounded-2xl bg-white text-sm">
                <Image
                  src={guide.picture}
                  alt={guide.pictureAlt}
                  width={1680}
                  height={720}
                  sizes="(min-width: 768px) 672px, 100vw"
                  className="aspect-[2.6] w-full object-cover"
                />
                <div className="p-4">
                  <h2 className="text-xl font-semibold">
                    {cityOf(to)}, {AIRPORTS[to].country}
                  </h2>
                  <p className="mt-0.5 text-body">
                    {dates} · {nights}
                    {landsAtNight(offer) && ", counting the one you land in"}
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsChoosingStay(true)}
                    className={`mt-3 flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left transition-colors ${
                      stay
                        ? "bg-canvas hover:bg-panel"
                        : "border border-dashed border-brand-line hover:bg-brand-faint"
                    }`}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">
                        {stay ? stay.name : "Add a stay"}
                      </span>
                      <span className="mt-0.5 block text-[13px] text-body">
                        {stay ? stay.note : `See places to sleep for ${nights}`}
                      </span>
                    </span>
                    {stay ? (
                      <span className="text-[13px] font-medium text-brand-text">
                        Change
                      </span>
                    ) : (
                      <Plus
                        aria-hidden="true"
                        className="size-5 text-brand-text"
                      />
                    )}
                  </button>
                </div>
              </section>
            </Stop>
            {days.map((day, index) => (
              <Stop key={day.date} id={dayId(day.number)} marker={day.number}>
                <DayCard
                  day={day}
                  isFirst={index === 0}
                  onSwap={({ key, next }) =>
                    next && dispatch({ type: "swap", key, activity: next.name })
                  }
                />
              </Stop>
            ))}
            {!hasNoFlight && flightStop(1)}
          </ol>
          <div className="mt-6">
            <TripCosts offer={offer} stay={stay} hasNoFlight={hasNoFlight} />
          </div>
        </div>
      </div>

      <div className="shrink-0 bg-white px-4 py-3 lg:rounded-3xl lg:px-5">
        <div className="mx-auto flex max-w-[720px] items-center justify-between gap-3">
          <p className="text-[13px] text-body">
            <span className="block text-lg leading-6 font-semibold text-ink">
              {hasNoFlight
                ? "No flights"
                : formatNaira(tripTotal(offer, groupTotal(offer.search.group)))}
            </span>
            {hasNoFlight
              ? "You took them out of your trip"
              : `Flights for ${describeTravellers(offer.search.group)}`}
          </p>
          {hasNoFlight ? (
            <button
              type="button"
              onClick={() => dispatch({ type: "addFlight" })}
              className={mainButton}
            >
              Add flights
            </button>
          ) : (
            <Link
              href={`/booking/${offer.reference}/details`}
              className={mainButton}
            >
              Book flights
            </Link>
          )}
        </div>
      </div>

      {isChoosingStay && (
        <ChooseStay
          city={cityOf(to)}
          stays={guide.stays}
          chosen={chat.stay}
          onChoose={(name) => dispatch({ type: "chooseStay", stay: name })}
          onClose={() => setIsChoosingStay(false)}
        />
      )}
    </>
  );
}

const shape = "animate-pulse rounded-2xl bg-white motion-reduce:animate-none";

/** The plan before the flights are here. */
function PlanSkeleton({
  brief,
  isReady,
  onDone,
}: {
  brief: TripBrief;
  isReady: boolean;
  onDone: () => void;
}) {
  return (
    <div className="min-h-0 flex-1 overflow-hidden px-3 pt-4 lg:px-1">
      <div className="mx-auto max-w-[720px]">
        <h1 className="font-heading text-[32px] leading-10 font-extrabold tracking-[-0.02em] text-title">
          {tripName(brief)}
        </h1>
        <SearchProgress
          label={`Finding flights and things to do in ${cityOf(brief.to!)}`}
          isReady={isReady}
          onDone={onDone}
        />
        <div aria-hidden="true" className="mt-3 flex flex-col gap-4">
          <div className={`${shape} h-64`} />
          <div className={`${shape} h-28`} />
          <div className={`${shape} h-72`} />
        </div>
      </div>
    </div>
  );
}

function NoPlan({ children }: { children: ReactNode }) {
  return (
    <p
      role="status"
      className="m-auto max-w-[420px] rounded-3xl bg-white p-7 text-center text-sm text-body"
    >
      {children}
    </p>
  );
}

function PlanFor({
  href,
  ...props
}: Omit<FoundPlanProps, "offer"> & { href: string }) {
  const { brief } = props.chat;
  const answer = useTripFlights(href);
  // Plans found before don't need the loading line again.
  const [isShown, setIsShown] = useState(() => wasFound(href));
  const show = useCallback(
    () => moveWithin("to-plan", () => setIsShown(true)),
    [],
  );

  if (!isShown || !answer) {
    return (
      <PlanSkeleton brief={brief} isReady={answer !== null} onDone={show} />
    );
  }
  if (answer === "failed") {
    return (
      <NoPlan>
        The flights didn&apos;t load. Check your connection, then reload the
        page.
      </NoPlan>
    );
  }
  if (!answer.found) {
    const { when } = brief;
    return (
      <NoPlan>
        I found no flights to {cityOf(brief.to!)}
        {when?.length === 10 && ` on ${formatDate(when)}`}. Tell me another date
        in the chat and I&apos;ll look again.
      </NoPlan>
    );
  }
  return <FoundPlan offer={answer.found} {...props} />;
}

/** The day-by-day trip. Looks for flights again when the brief changes. */
export function TripPlan(props: Omit<FoundPlanProps, "offer">) {
  const { brief, flight } = props.chat;
  if (flight) return <FoundPlan offer={flight} {...props} />;
  const href = flightsHref(brief);
  return href && <PlanFor key={href} href={href} {...props} />;
}
