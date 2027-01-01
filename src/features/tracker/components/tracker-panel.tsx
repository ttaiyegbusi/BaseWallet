import { ArrowLeft, Check, Link2, Plane } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Panel, panelCard } from "@/components/panel";
import { DetailRows } from "@/features/bookings/components/detail-rows";
import { AirlineLogo } from "@/features/flights/components/airline-logo";
import { Dot } from "@/features/flights/components/dot";
import {
  dashes,
  JourneySummary,
} from "@/features/flights/components/journey-summary";
import { JourneyTimeline } from "@/features/flights/components/journey-timeline";
import { AIRLINE_NAMES, AIRPORTS } from "@/features/flights/places";
import { addMinutes, formatTime } from "@/features/flights/time";
import {
  announced,
  BOARDING_MINUTES,
  expectedTimes,
  headline,
} from "../progress";
import type { Phase, Progress, TrackedFlight } from "../types";
import { PunctualityBadge } from "./punctuality-badge";
import { TrackerLink } from "./tracker-link";

const roundButton =
  "flex size-9 shrink-0 items-center justify-center rounded-full border border-panel-line bg-white text-body transition duration-150 hover:text-ink active:scale-95";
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

/** The way from one airport to the other, with the plane where it is now. */
function Line({ flown, phase }: { flown: number; phase: Phase }) {
  const glide = "transition-[flex-grow] duration-1000 ease-linear";
  if (phase === "cancelled") return <span className={`${dashes} flex-1`} />;
  return (
    <>
      <span
        style={{ flexGrow: flown }}
        className={`relative h-[3px] basis-0 overflow-hidden rounded-full bg-brand ${glide}`}
      >
        {phase === "flying" && (
          <span className="tracker-shine absolute inset-y-0 w-[45%]" />
        )}
      </span>
      <Plane className="size-4 shrink-0 rotate-45 fill-ink text-ink" />
      <span
        style={{ flexGrow: 1 - flown }}
        className={`${dashes} basis-0 ${glide}`}
      />
    </>
  );
}

interface Fact {
  name: string;
  value: string | null;
}

const withoutName = (terminal: string) => terminal.replace("Terminal ", "");

/** What a traveller has to find next, the most useful first. */
function nextFacts(
  flight: TrackedFlight,
  progress: Progress,
): { title: string; city: string; facts: Fact[] } {
  const { leg } = flight;
  const { phase } = progress;
  const { departureGate, arrivalGate, belt } = announced(flight, progress);
  if (phase === "scheduled" || phase === "boarding") {
    const boards = addMinutes(expectedTimes(flight).departs, -BOARDING_MINUTES);
    return {
      title: phase === "boarding" ? "Go to your gate" : "Before you fly",
      city: AIRPORTS[leg.from].city,
      facts: [
        { name: "Terminal", value: withoutName(leg.fromTerminal) },
        { name: "Gate", value: departureGate },
        {
          name: phase === "boarding" ? "Boarding since" : "Boarding",
          value: formatTime(boards),
        },
      ],
    };
  }
  const terminal = { name: "Terminal", value: withoutName(leg.toTerminal) };
  const bags = { name: "Bag belt", value: belt };
  const gate = { name: "Gate", value: arrivalGate };
  const isDown = phase === "landed" || phase === "arrived";
  return {
    title: isDown ? "Collect your bags" : "When you land",
    city: AIRPORTS[leg.to].city,
    facts: isDown ? [bags, terminal, gate] : [terminal, gate, bags],
  };
}

/** The one card that changes with the flight. */
function NextCard({ flight, progress }: TrackerPanelProps) {
  if (progress.phase === "cancelled") {
    return (
      <Panel title="What you can do">
        <p className={`${panelCard} px-3 py-2.5 leading-5 text-body`}>
          {AIRLINE_NAMES[flight.leg.airline]} has cancelled this flight. If you
          have a ticket, ask them for another flight or your money back.
        </p>
      </Panel>
    );
  }
  const { title, city, facts } = nextFacts(flight, progress);
  return (
    <Panel title={title} note={city}>
      <dl className={`${panelCard} grid grid-cols-3 gap-3 px-3 py-2.5`}>
        {facts.map(({ name, value }) => (
          <div key={name}>
            <dt className="text-[13px] leading-[18px] text-body">{name}</dt>
            <dd
              className={`mt-0.5 leading-6 whitespace-nowrap ${value ? "text-lg font-medium sm:text-xl sm:leading-6" : "text-muted"}`}
            >
              {value ?? "Not yet"}
            </dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}

/** What most people don't need, so it starts closed. */
function MoreCard({ flight, progress }: TrackerPanelProps) {
  const { phase, altitudeFeet, speedKmh, kmLeft } = progress;
  const times = expectedTimes(flight);
  const isDown = phase === "landed" || phase === "arrived";
  const isUp = isDown || phase === "flying";
  const whole = (value: number) => number.format(Math.round(value));
  return (
    <Panel title="More about this flight" collapsible startsClosed>
      <div className={panelCard}>
        <DetailRows
          rows={[
            ["Plane", flight.aircraft],
            ["Distance", `${whole(flight.km)} km`],
            ...(phase === "flying"
              ? ([
                  ["Still to go", `${whole(kmLeft)} km`],
                  ["Altitude", `${whole(altitudeFeet)} ft`],
                  ["Speed", `${whole(speedKmh)} km/h`],
                ] as [string, string][])
              : []),
            ...(phase === "cancelled"
              ? []
              : ([
                  [isUp ? "Took off" : "Takes off", formatTime(times.takesOff)],
                  [isDown ? "Landed" : "Lands", formatTime(times.lands)],
                ] as [string, string][])),
          ]}
        />
      </div>
    </Panel>
  );
}

interface TrackerPanelProps {
  flight: TrackedFlight;
  progress: Progress;
}

export function TrackerPanel({ flight, progress }: TrackerPanelProps) {
  const { leg, bookingReference } = flight;
  const { phase } = progress;
  const { departs, arrives } = expectedTimes(flight);
  const { departureGate, arrivalGate } = announced(flight, progress);
  const withGate = (terminal: string, gate: string | null) =>
    gate ? `${terminal} · Gate ${gate}` : terminal;
  const expected = {
    legs: [
      {
        ...leg,
        departs,
        arrives,
        fromTerminal: withGate(leg.fromTerminal, departureGate),
        toTerminal: withGate(leg.toTerminal, arrivalGate),
      },
    ],
  };

  return (
    <div className="rounded-t-[28px] bg-canvas p-4 shadow-pill lg:h-full lg:overflow-y-auto lg:overscroll-contain lg:rounded-[28px] lg:p-3 lg:shadow-[0_6px_24px_rgb(15_19_31/0.12)]">
      <div className="flex items-center gap-2.5">
        <TrackerLink
          href="/flight-tracker"
          aria-label="Back to the flight search"
          className={roundButton}
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
        </TrackerLink>
        <p className="flex min-w-0 flex-1 items-center justify-center text-sm text-body">
          <AirlineLogo airline={leg.airline} className="mr-2 size-6 shrink-0" />
          <span className="truncate">{AIRLINE_NAMES[leg.airline]}</span>
          <Dot />
          {leg.flightNumber}
        </p>
        <CopyLink />
      </div>

      <div className="mt-4 mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 px-1">
        <h1 className="text-[28px] leading-9 font-semibold tracking-[-0.01em] text-title tabular-nums">
          <span className="sr-only">
            {leg.flightNumber}, {AIRPORTS[leg.from].city} to{" "}
            {AIRPORTS[leg.to].city}:{" "}
          </span>
          {headline(flight, progress)}
        </h1>
        <PunctualityBadge flight={flight} />
      </div>

      <div className="flex flex-col gap-2">
        <Panel
          title="Flight"
          note={
            bookingReference && (
              <Link
                href={`/bookings/${bookingReference}`}
                className="text-sm font-medium text-brand-text hover:underline"
              >
                View your booking
              </Link>
            )
          }
        >
          <div className={`${panelCard} px-3 py-2.5`}>
            <JourneySummary
              journey={expected}
              planned={leg}
              line={<Line flown={progress.flown} phase={phase} />}
            />
          </div>
        </Panel>

        <NextCard flight={flight} progress={progress} />

        <Panel title="Trip Details">
          <div className={`${panelCard} p-3`}>
            <JourneyTimeline journey={expected} />
          </div>
        </Panel>

        <MoreCard flight={flight} progress={progress} />
      </div>

      <p className="mt-4 mb-1 text-center text-xs text-body">
        Sample version. Flights, times and positions are examples.
      </p>
    </div>
  );
}
