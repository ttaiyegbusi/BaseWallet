import { PlaneLanding, PlaneTakeoff, Timer } from "lucide-react";
import { Fragment, type ReactNode } from "react";
import { isLongWait, layovers } from "../journey";
import { AIRLINE_NAMES, AIRPORTS } from "../places";
import { formatDate, formatDuration, formatTime } from "../time";
import type { AirportCode, Cabin, Journey, Leg } from "../types";
import { AirlineLogo } from "./airline-logo";
import { Dot } from "./dot";

export const CABIN_NAMES: Record<Cabin, string> = {
  economy: "Economy",
  premium: "Premium Economy",
  business: "Business",
};

interface StopProps {
  marker: ReactNode;
  time: string;
  airport: AirportCode;
  terminal: string;
  /** What happens next: the plane taken or the wait. */
  children?: ReactNode;
}

function Stop({ marker, time, airport, terminal, children }: StopProps) {
  return (
    <li className="relative pb-4 pl-7 last:pb-0">
      <span
        aria-hidden="true"
        className="absolute top-3 bottom-[-8px] left-[7px] w-0.5 bg-line in-[li:last-child]:hidden"
      />
      <span
        aria-hidden="true"
        className="absolute top-0.5 left-0 flex size-4 items-center justify-center bg-white"
      >
        {marker}
      </span>
      <p className="leading-5 text-body">
        {formatDate(time)}
        <Dot />
        {formatTime(time)}
      </p>
      <p className="mt-1 leading-5 text-body">
        <span className="mr-1.5 font-medium text-ink">{airport}</span>
        {AIRPORTS[airport].name}
      </p>
      <p className="mt-1 leading-5 text-body">{terminal}</p>
      {children}
    </li>
  );
}

function PlaneCard({ leg, cabin }: { leg: Leg; cabin?: Cabin }) {
  return (
    <div className="mt-3 flex items-center gap-3 rounded-xl border border-line px-3 py-2.5">
      <AirlineLogo airline={leg.airline} className="size-7 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="font-medium">{AIRLINE_NAMES[leg.airline]}</p>
        <p className="mt-0.5 flex flex-wrap items-center text-[13px] text-body">
          {cabin && (
            <>
              Cabin Class {CABIN_NAMES[cabin]}
              <span
                aria-hidden="true"
                className="mx-2 h-3 w-px bg-line-strong"
              />
            </>
          )}
          Flight {leg.flightNumber}
        </p>
      </div>
      <p className="flex shrink-0 items-center gap-1 text-[13px] text-brand-text">
        <Timer aria-hidden="true" className="size-3.5" />
        {formatDuration(leg.minutes)}
      </p>
    </div>
  );
}

function WaitCard({ city, minutes }: { city: string; minutes: number }) {
  const hours = Math.floor(minutes / 60);
  const length = [
    hours > 0 && `${hours}${hours === 1 ? "hr" : "hrs"}`,
    minutes % 60 > 0 && `${minutes % 60} mins`,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <div className="mt-3 rounded-xl bg-brand-faint px-3 py-2.5">
      <p className="flex items-center gap-1 text-brand-text">
        <Timer aria-hidden="true" className="size-3.5" />
        {isLongWait(minutes) ? "Long wait" : "Short wait"}
      </p>
      <p className="mt-1 text-[13px] text-body">
        {length} layover in {city}
      </p>
    </div>
  );
}

const landed = <span className="size-2.5 rounded-full bg-brand" />;
const boarding = (
  <span className="size-2.5 rounded-full border-2 border-brand" />
);

interface JourneyTimelineProps {
  journey: Journey;
  /** Left out when it isn't about one person's ticket. */
  cabin?: Cabin;
}

/** Every take-off, landing and wait, in order. */
export function JourneyTimeline({ journey, cabin }: JourneyTimelineProps) {
  const waits = layovers(journey);
  return (
    <ol>
      {journey.legs.map((leg, index) => {
        const wait = waits[index];
        return (
          <Fragment key={leg.departs}>
            <Stop
              marker={
                index === 0 ? <PlaneTakeoff className="size-3.5" /> : boarding
              }
              time={leg.departs}
              airport={leg.from}
              terminal={leg.fromTerminal}
            >
              <PlaneCard leg={leg} cabin={cabin} />
            </Stop>
            <Stop
              marker={
                wait ? landed : <PlaneLanding className="size-3.5 text-brand" />
              }
              time={leg.arrives}
              airport={leg.to}
              terminal={leg.toTerminal}
            >
              {wait && (
                <WaitCard
                  city={AIRPORTS[wait.airport].city}
                  minutes={wait.minutes}
                />
              )}
            </Stop>
          </Fragment>
        );
      })}
    </ol>
  );
}
