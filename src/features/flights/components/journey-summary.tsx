import { Plane, PlaneLanding, PlaneTakeoff, Timer } from "lucide-react";
import type { ReactNode } from "react";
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

/** The way that is still to fly. */
export const dashes =
  "h-[3px] bg-[repeating-linear-gradient(90deg,var(--color-line)_0_8px,transparent_8px_14px)]";

interface EndProps {
  airport: AirportCode;
  time: string;
  planned?: string;
  aligned?: boolean;
  className?: string;
}

function End({ airport, time, planned, aligned, className = "" }: EndProps) {
  const { weekday, day, month } = dateParts(time);
  return (
    <div
      data-journey-part="end"
      className={`whitespace-nowrap ${aligned ? "max-sm:shrink-0 sm:flex-1" : "shrink-0"} ${className}`}
    >
      <p className="text-lg leading-6 font-medium sm:text-xl">
        {formatTime(time)}
      </p>
      {planned && planned !== time && (
        <p className="text-[13px] text-muted">
          <span className="sr-only">Planned for </span>
          <s>{formatTime(planned)}</s>
        </p>
      )}
      <p className="mt-1 font-medium">
        {aligned && AIRPORTS[airport].shortName ? (
          <>
            <span className="sm:hidden">{AIRPORTS[airport].city}</span>
            <span className="max-sm:hidden">{AIRPORTS[airport].shortName}</span>
          </>
        ) : (
          AIRPORTS[airport].city
        )}
      </p>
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
  /**
   * Keeps the route in the same place on every card in a list, and names the
   * airport where a city has several.
   */
  aligned?: boolean;
  /** The first plan for a flight that is late. Shown crossed out. */
  planned?: { departs: string; arrives: string };
  /** Replaces the line with the plane at its start. */
  line?: ReactNode;
}

/** Departure on the left, arrival on the right and the route between them. */
export function JourneySummary({
  journey,
  compact,
  aligned,
  planned,
  line,
}: JourneySummaryProps) {
  const start = firstLeg(journey);
  const end = lastLeg(journey);
  const duration = formatDuration(journeyMinutes(journey));
  // An aligned card has too little room for these on a phone.
  const endIcon = `size-3.5 ${aligned ? "max-sm:hidden" : ""}`;

  return (
    <div
      className={`flex flex-1 items-center justify-between text-sm sm:gap-6 ${aligned ? "gap-1.5" : "gap-3"}`}
    >
      <End
        airport={start.from}
        time={start.departs}
        planned={planned?.departs}
        aligned={aligned}
      />
      <div
        data-journey-part="line"
        className={`min-w-0 text-[13px] text-body ${
          aligned
            ? "max-w-[253px] flex-1 sm:flex-[0_1_253px]"
            : compact
              ? "max-w-[150px] flex-1"
              : "max-w-[300px] flex-1"
        }`}
      >
        {compact ? (
          <p className="text-center text-xs whitespace-nowrap text-muted">
            {duration}
            <Dot />
            {stopsLabel(journey)}
          </p>
        ) : (
          <p
            className={`flex items-center text-muted ${aligned ? "justify-center sm:justify-between" : "justify-between"}`}
          >
            <PlaneTakeoff aria-hidden="true" className={endIcon} />
            <span className="flex items-center gap-1 whitespace-nowrap text-body">
              <Timer aria-hidden="true" className="size-3.5" />
              {duration}
            </span>
            <PlaneLanding aria-hidden="true" className={endIcon} />
          </p>
        )}
        <div aria-hidden="true" className="my-1.5 flex items-center">
          <span className="size-1.5 shrink-0 rounded-full bg-brand" />
          {line ?? (
            <>
              <Plane className="size-4 shrink-0 rotate-45 fill-ink text-ink" />
              <span className={`${dashes} flex-1`} />
            </>
          )}
          <span className="size-1.5 shrink-0 rounded-full bg-brand" />
        </div>
        <p
          className={`flex items-center justify-between whitespace-nowrap ${aligned ? "max-sm:flex-wrap" : ""}`}
        >
          <span>{start.from}</span>
          {!compact && (
            <span
              className={
                aligned
                  ? "max-sm:order-last max-sm:w-full max-sm:text-center"
                  : ""
              }
            >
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
      <End
        airport={end.to}
        time={end.arrives}
        planned={planned?.arrives}
        aligned={aligned}
        className="text-right"
      />
    </div>
  );
}
