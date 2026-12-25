import { Plane, PlaneLanding, PlaneTakeoff, Timer } from "lucide-react";
import {
  firstLeg,
  journeyMinutes,
  lastLeg,
  stopAirports,
  stopsLabel,
} from "../journey";
import { AIRPORTS } from "../places";
import { dateParts, formatDuration, formatTime } from "../time";
import type { AirportCode, Journey } from "../types";
import { Dot } from "./dot";

interface EndProps {
  airport: AirportCode;
  time: string;
  className?: string;
}

function End({ airport, time, className = "" }: EndProps) {
  const { weekday, day, month } = dateParts(time);
  return (
    <div className={`shrink-0 whitespace-nowrap ${className}`}>
      <p className="text-lg leading-6 font-medium sm:text-xl">
        {formatTime(time)}
      </p>
      <p className="mt-1 font-medium">{AIRPORTS[airport].city}</p>
      <p className="mt-0.5 text-[13px] text-muted">
        {weekday}
        <Dot />
        {day} {month}
      </p>
    </div>
  );
}

interface JourneySummaryProps {
  journey: Journey;
  /** Puts everything on fewer lines, for narrow cards. */
  compact?: boolean;
}

/** Departure on the left, arrival on the right and the route between them. */
export function JourneySummary({ journey, compact }: JourneySummaryProps) {
  const start = firstLeg(journey);
  const end = lastLeg(journey);
  const duration = formatDuration(journeyMinutes(journey));

  return (
    <div className="flex flex-1 items-center justify-between gap-3 text-sm sm:gap-6">
      <End airport={start.from} time={start.departs} />
      <div
        className={`min-w-0 flex-1 text-[13px] text-body ${compact ? "max-w-[150px]" : "max-w-[300px]"}`}
      >
        {compact ? (
          <p className="text-center text-xs whitespace-nowrap text-muted">
            {duration}
            <Dot />
            {stopsLabel(journey)}
          </p>
        ) : (
          <p className="flex items-center justify-between text-muted">
            <PlaneTakeoff aria-hidden="true" className="size-3.5" />
            <span className="flex items-center gap-1 text-body">
              <Timer aria-hidden="true" className="size-3.5" />
              {duration}
            </span>
            <PlaneLanding aria-hidden="true" className="size-3.5" />
          </p>
        )}
        <div aria-hidden="true" className="my-1.5 flex items-center">
          <span className="size-1.5 shrink-0 rounded-full bg-brand" />
          <Plane className="size-4 shrink-0 rotate-45 fill-ink text-ink" />
          <span className="h-[3px] flex-1 bg-[repeating-linear-gradient(90deg,var(--color-line)_0_8px,transparent_8px_14px)]" />
          <span className="size-1.5 shrink-0 rounded-full bg-brand" />
        </div>
        <p className="flex items-center justify-between whitespace-nowrap">
          <span>{start.from}</span>
          {!compact && (
            <span>
              {stopsLabel(journey)}
              {stopAirports(journey).map((airport) => (
                <span key={airport} className="max-sm:hidden">
                  <Dot />
                  {airport}
                </span>
              ))}
            </span>
          )}
          <span>{end.to}</span>
        </p>
      </div>
      <End airport={end.to} time={end.arrives} className="text-right" />
    </div>
  );
}
