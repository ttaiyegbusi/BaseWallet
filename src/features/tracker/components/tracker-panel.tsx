import {
  ArrowLeft,
  Check,
  ChevronRight,
  Link2,
  Plane,
  TicketsPlane,
} from "lucide-react";
import Link from "next/link";
import { type ReactNode, useEffect, useState } from "react";
import { AirlineLogo } from "@/features/flights/components/airline-logo";
import { AIRLINE_NAMES, AIRPORTS } from "@/features/flights/places";
import {
  addMinutes,
  formatDate,
  formatDuration,
  formatTime,
} from "@/features/flights/time";
import type { AirportCode } from "@/features/flights/types";
import { announced, expectedTimes, headline } from "../progress";
import type { Phase, Progress, TrackedFlight } from "../types";
import { PunctualityBadge } from "./punctuality-badge";
import { TrackerLink } from "./tracker-link";

const roundButton =
  "flex size-9 items-center justify-center rounded-full bg-canvas text-body transition duration-150 hover:bg-panel hover:text-ink active:scale-95";
const number = new Intl.NumberFormat("en-GB");
const COPIED_MS = 2000;

function CopyLink() {
  const [isCopied, setIsCopied] = useState(false);
  useEffect(() => {
    if (!isCopied) return;
    const timer = setTimeout(() => setIsCopied(false), COPIED_MS);
    return () => clearTimeout(timer);
  }, [isCopied]);

  return (
    <button
      type="button"
      aria-label={isCopied ? "Link copied" : "Copy a link to this flight"}
      title="Copy a link to this flight"
      onClick={() =>
        navigator.clipboard?.writeText(location.href).then(
          () => setIsCopied(true),
          () => {},
        )
      }
      className={roundButton}
    >
      {isCopied ? (
        <Check aria-hidden="true" className="size-4 text-done" />
      ) : (
        <Link2 aria-hidden="true" className="size-4" />
      )}
    </button>
  );
}

interface EndProps {
  code: AirportCode;
  planned: string;
  expected: string;
  isRight?: boolean;
}

function End({ code, planned, expected, isRight }: EndProps) {
  return (
    <div className={isRight ? "text-right" : ""}>
      <p className="font-heading text-[28px] leading-8 font-extrabold tracking-[-0.01em] text-title">
        {code}
      </p>
      <p className="mt-1 text-sm font-medium">{AIRPORTS[code].city}</p>
      <p className="mt-0.5 text-[13px] text-body tabular-nums">
        {planned !== expected && (
          <s className="mr-1.5 text-muted">
            <span className="sr-only">Planned for </span>
            {formatTime(planned)}
          </s>
        )}
        <span className={planned === expected ? "" : "text-warn-text"}>
          {formatTime(expected)}
        </span>
      </p>
    </div>
  );
}

/** The way from one airport to the other, with the plane on it. */
function Line({ flown, phase }: { flown: number; phase: Phase }) {
  const isCancelled = phase === "cancelled";
  return (
    <div aria-hidden="true" className="relative mt-[13px] h-1.5 flex-1">
      <div className="absolute inset-0 rounded-full bg-line" />
      <div
        style={{ width: `${flown * 100}%` }}
        className="absolute inset-y-0 left-0 overflow-hidden rounded-full bg-linear-to-r from-[#a9cffd] to-brand transition-[width] duration-1000 ease-linear"
      >
        {phase === "flying" && (
          <span className="tracker-shine absolute inset-y-0 w-[30%]" />
        )}
      </div>
      {!isCancelled && (
        // Stays on the line at both ends.
        <span
          style={{ left: `calc(${flown * 100}% - ${flown * 28}px)` }}
          className="absolute -top-[11px] flex size-7 items-center justify-center rounded-full bg-white shadow-[0_2px_8px_rgb(15_19_31/0.18)] transition-[left] duration-1000 ease-linear"
        >
          <Plane className="size-3.5 rotate-45 fill-brand text-brand" />
        </span>
      )}
    </div>
  );
}

function Figure({
  name,
  value,
  unit,
}: {
  name: string;
  value: number;
  unit: string;
}) {
  return (
    <div className="flex-1 rounded-2xl bg-canvas px-3 py-2.5">
      <dt className="text-xs text-body">{name}</dt>
      <dd className="mt-1 text-[17px] leading-6 font-medium tabular-nums">
        {number.format(Math.round(value))}
        <span className="ml-1 text-xs font-normal text-body">{unit}</span>
      </dd>
    </div>
  );
}

interface Fact {
  name: string;
  value: string | null;
}

function Place({
  title,
  code,
  facts,
}: {
  title: string;
  code: AirportCode;
  facts: Fact[];
}) {
  return (
    <section className="rounded-2xl border border-line p-3.5">
      <h2 className="text-[13px] text-body">{title}</h2>
      <p className="mt-0.5 text-sm font-medium">{AIRPORTS[code].name}</p>
      <dl className="mt-3 flex gap-6 text-sm">
        {facts.map(({ name, value }) => (
          <div key={name}>
            <dt className="text-xs text-body">{name}</dt>
            <dd className={`mt-0.5 ${value ? "font-medium" : "text-muted"}`}>
              {value ?? "Not yet known"}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** How many of the four steps are behind it. */
const STEPS_DONE: Record<Phase, number> = {
  cancelled: 0,
  scheduled: 0,
  boarding: 0,
  leaving: 1,
  flying: 2,
  landed: 3,
  arrived: 4,
};

function Steps({ flight, phase }: { flight: TrackedFlight; phase: Phase }) {
  const times = expectedTimes(flight);
  const done = STEPS_DONE[phase];
  const steps = [
    { past: "Left the gate", next: "Leaves the gate", time: times.departs },
    { past: "Took off", next: "Takes off", time: times.takesOff },
    { past: "Landed", next: "Lands", time: times.lands },
    { past: "Reached the gate", next: "Reaches the gate", time: times.arrives },
  ];
  return (
    <ol>
      {steps.map(({ past, next, time }, index) => {
        const isDone = index < done;
        return (
          <li
            key={past}
            className="relative flex items-center gap-3 pb-4 text-sm last:pb-0"
          >
            <span
              aria-hidden="true"
              className={`absolute top-4 bottom-[-4px] left-[9px] w-0.5 in-[li:last-child]:hidden ${index < done - 1 ? "bg-brand" : "bg-line"}`}
            />
            <span
              aria-hidden="true"
              className={`relative flex size-5 shrink-0 items-center justify-center rounded-full ${isDone ? "bg-brand text-white" : "border-2 border-line-strong bg-white"}`}
            >
              {isDone && <Check className="size-3" strokeWidth={3} />}
            </span>
            <span className={`flex-1 ${isDone ? "font-medium" : "text-body"}`}>
              {isDone ? past : next}
            </span>
            <span className="text-body tabular-nums">{formatTime(time)}</span>
          </li>
        );
      })}
    </ol>
  );
}

/** The card over the map. It scrolls on its own on a large screen. */
export function PanelCard({ children }: { children: ReactNode }) {
  return (
    <div className="tracker-panel relative z-10 -mt-8 rounded-t-[28px] bg-white shadow-pill lg:absolute lg:inset-y-4 lg:left-4 lg:mt-0 lg:w-[400px] lg:overflow-y-auto lg:overscroll-contain lg:rounded-[28px] lg:shadow-[0_6px_24px_rgb(15_19_31/0.12)]">
      <div className="p-5">{children}</div>
    </div>
  );
}

export function PanelTop({ children }: { children?: ReactNode }) {
  return (
    <div className="flex min-h-9 items-center gap-3">
      <TrackerLink
        href="/flight-tracker"
        aria-label="Back to the flight search"
        className={roundButton}
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
      </TrackerLink>
      {children}
    </div>
  );
}

interface TrackerPanelProps {
  flight: TrackedFlight;
  progress: Progress;
}

export function TrackerPanel({ flight, progress }: TrackerPanelProps) {
  const { leg, bookingReference } = flight;
  const { phase } = progress;
  const times = expectedTimes(flight);
  const { departureGate, arrivalGate, belt } = announced(flight, progress);

  // A flight that isn't going never gets a gate.
  const onlyTerminal = (facts: Fact[]) =>
    phase === "cancelled" ? facts.slice(0, 1) : facts;

  return (
    <PanelCard>
      <PanelTop>
        <AirlineLogo airline={leg.airline} className="size-8 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="text-sm leading-5 font-medium">{leg.flightNumber}</p>
          <p className="truncate text-[13px] leading-[18px] text-body">
            {AIRLINE_NAMES[leg.airline]}
          </p>
        </div>
        <CopyLink />
      </PanelTop>

      <div className="mt-5 flex flex-wrap items-center gap-2 text-[13px] text-body">
        <PunctualityBadge flight={flight} />
        {formatDate(leg.departs)}
      </div>
      <h1 className="mt-2 font-heading text-[34px] leading-10 font-extrabold tracking-[-0.02em] text-title tabular-nums">
        <span className="sr-only">
          {leg.flightNumber}, {AIRPORTS[leg.from].city} to{" "}
          {AIRPORTS[leg.to].city}:{" "}
        </span>
        {headline(flight, progress)}
      </h1>

      <div className="mt-5 flex gap-4">
        <End code={leg.from} planned={leg.departs} expected={times.departs} />
        <Line flown={progress.flown} phase={phase} />
        <End
          code={leg.to}
          planned={leg.arrives}
          expected={times.arrives}
          isRight
        />
      </div>

      {phase === "flying" && (
        <dl className="mt-5 flex gap-2">
          <Figure name="Altitude" value={progress.altitudeFeet} unit="ft" />
          <Figure name="Speed" value={progress.speedKmh} unit="km/h" />
          <Figure name="To go" value={progress.kmLeft} unit="km" />
        </dl>
      )}
      {phase === "cancelled" && (
        <p className="mt-5 rounded-2xl bg-danger-soft px-3.5 py-3 text-sm text-danger-text">
          {AIRLINE_NAMES[leg.airline]} has cancelled this flight. If you have a
          ticket, ask them for another flight or your money back.
        </p>
      )}

      {bookingReference && (
        <Link
          href={`/bookings/${bookingReference}`}
          className={`${phase === "flying" ? "mt-2" : "mt-5"} flex items-center gap-2.5 rounded-2xl bg-brand-soft px-3.5 py-3 text-sm font-medium text-brand-text transition-colors hover:bg-brand-line`}
        >
          <TicketsPlane aria-hidden="true" className="size-4" />
          <span className="flex-1">Your booking {bookingReference}</span>
          <ChevronRight aria-hidden="true" className="size-4" />
        </Link>
      )}

      {phase !== "cancelled" && (
        <div className="mt-6">
          <Steps flight={flight} phase={phase} />
        </div>
      )}

      <div className="mt-6 flex flex-col gap-2">
        <Place
          title="Leaves from"
          code={leg.from}
          facts={onlyTerminal([
            {
              name: "Terminal",
              value: leg.fromTerminal.replace("Terminal ", ""),
            },
            { name: "Gate", value: departureGate },
            {
              name: "Boarding",
              value: formatTime(addMinutes(times.departs, -45)),
            },
          ])}
        />
        <Place
          title="Lands at"
          code={leg.to}
          facts={onlyTerminal([
            {
              name: "Terminal",
              value: leg.toTerminal.replace("Terminal ", ""),
            },
            { name: "Gate", value: arrivalGate },
            { name: "Bag belt", value: belt },
          ])}
        />
      </div>

      <dl className="mt-4 flex flex-col gap-2 px-1 text-sm">
        {[
          { name: "Plane", value: flight.aircraft },
          { name: "Flight time", value: formatDuration(leg.minutes) },
          {
            name: "Distance",
            value: `${number.format(Math.round(flight.km))} km`,
          },
        ].map(({ name, value }) => (
          <div key={name} className="flex justify-between gap-3">
            <dt className="text-body">{name}</dt>
            <dd className="font-medium">{value}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-5 text-center text-xs text-body">
        Sample version. Flights, times and positions are examples.
      </p>
    </PanelCard>
  );
}
