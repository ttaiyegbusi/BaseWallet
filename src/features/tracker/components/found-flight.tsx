import { ChevronRight } from "lucide-react";
import { AirlineLogo } from "@/features/flights/components/airline-logo";
import { AIRLINE_NAMES, AIRPORTS } from "@/features/flights/places";
import { formatDate, formatTime } from "@/features/flights/time";
import { expectedTimes, headline, progressAt } from "../progress";
import type { TrackedFlight } from "../types";
import { PunctualityBadge } from "./punctuality-badge";
import { FlightLink } from "./tracker-link";

interface FoundFlightProps {
  flight: TrackedFlight;
  now: number;
  /** Opens with Enter and with the button under the list. */
  isActive: boolean;
  /** Its place in the list, so they come in one after another. */
  index: number;
  onPoint: () => void;
}

export function FoundFlight({
  flight,
  now,
  isActive,
  index,
  onPoint,
}: FoundFlightProps) {
  const { leg } = flight;
  const { departs, arrives } = expectedTimes(flight);
  return (
    <li style={{ animationDelay: `${index * 35}ms` }} className="tracker-row">
      <FlightLink
        flight={flight}
        onMouseMove={onPoint}
        onFocus={onPoint}
        className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 -outline-offset-3 transition-colors ${isActive ? "bg-brand-faint" : ""}`}
      >
        <AirlineLogo airline={leg.airline} className="size-9 shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm leading-5 font-medium">
            {AIRPORTS[leg.from].city} to {AIRPORTS[leg.to].city}
          </span>
          <span className="block truncate text-[13px] leading-5 text-body">
            {leg.flightNumber} · {AIRLINE_NAMES[leg.airline]}
          </span>
        </span>
        <span className="w-[150px] shrink-0 max-md:hidden">
          <span className="block text-sm leading-5 font-medium tabular-nums">
            {formatTime(departs)} – {formatTime(arrives)}
          </span>
          <span className="block text-[13px] leading-5 text-body">
            {formatDate(departs)}
          </span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1 sm:w-[150px] sm:items-start">
          <PunctualityBadge flight={flight} />
          <span className="text-xs text-body tabular-nums">
            {headline(flight, progressAt(flight, now))}
          </span>
        </span>
        <ChevronRight
          aria-hidden="true"
          className={`size-4 shrink-0 transition-colors max-sm:hidden ${isActive ? "text-brand" : "text-muted"}`}
        />
      </FlightLink>
    </li>
  );
}
