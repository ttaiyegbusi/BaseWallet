import { X } from "lucide-react";
import { AIRLINE_NAMES, AIRPORTS } from "@/features/flights/places";
import { formatDate, formatTime } from "@/features/flights/time";
import { announced, expectedTimes, headline } from "../progress";
import type { Progress, TrackedFlight } from "../types";

export type Spot = "from" | "to" | "plane";

interface Fact {
  name: string;
  value: string;
}

const number = new Intl.NumberFormat("en-GB");

/** What the card says about a city or the plane. */
function describe(
  spot: Spot,
  flight: TrackedFlight,
  progress: Progress,
  localTime: string,
): { title: string; note: string; facts: Fact[] } {
  const { leg } = flight;
  const times = expectedTimes(flight);
  const { departureGate, arrivalGate } = announced(flight, progress);
  if (spot === "plane") {
    const isFlying = progress.phase === "flying";
    return {
      title: headline(flight, progress),
      note: `${leg.flightNumber} · ${AIRLINE_NAMES[leg.airline]}`,
      facts: isFlying
        ? [
            {
              name: "Altitude",
              value: `${number.format(Math.round(progress.altitudeFeet))} ft`,
            },
            {
              name: "Speed",
              value: `${number.format(Math.round(progress.speedKmh))} km/h`,
            },
            {
              name: "To go",
              value: `${number.format(Math.round(progress.kmLeft))} km`,
            },
          ]
        : [{ name: "Plane", value: flight.aircraft }],
    };
  }
  const isFrom = spot === "from";
  const code = isFrom ? leg.from : leg.to;
  const time = isFrom ? times.departs : times.arrives;
  const gate = isFrom ? departureGate : arrivalGate;
  const terminal = isFrom ? leg.fromTerminal : leg.toTerminal;
  return {
    title: `${AIRPORTS[code].city} (${code})`,
    note: AIRPORTS[code].name,
    facts: [
      { name: "Local time", value: formatTime(localTime) },
      ...(progress.phase === "cancelled"
        ? []
        : [
            {
              name: isFrom ? "Leaves" : "Arrives",
              value: `${formatTime(time)}, ${formatDate(time).slice(4)}`,
            },
          ]),
      { name: "Terminal", value: terminal.replace("Terminal ", "") },
      ...(gate ? [{ name: "Gate", value: gate }] : []),
    ],
  };
}

interface MapCardProps {
  spot: Spot;
  flight: TrackedFlight;
  progress: Progress;
  /** Now, on a clock in the city. */
  localTime: string;
  onClose: () => void;
}

export function MapCard({
  spot,
  flight,
  progress,
  localTime,
  onClose,
}: MapCardProps) {
  const { title, note, facts } = describe(spot, flight, progress, localTime);
  return (
    <div
      role="dialog"
      aria-label={title}
      className="tracker-card w-[264px] rounded-3xl bg-white/90 p-4 shadow-pill backdrop-blur-xl"
    >
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="font-heading text-lg leading-6 font-extrabold text-title tabular-nums">
            {title}
          </p>
          <p className="mt-0.5 text-[13px] leading-[18px] text-body">{note}</p>
        </div>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="-mt-1 -mr-1 flex size-7 shrink-0 items-center justify-center rounded-full text-body transition-colors hover:bg-canvas hover:text-ink"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
        {facts.map(({ name, value }) => (
          <div key={name}>
            <dt className="text-xs text-body">{name}</dt>
            <dd className="mt-0.5 font-medium tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
