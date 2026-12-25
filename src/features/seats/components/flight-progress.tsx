import { routeArrow } from "../format";
import { countSeated } from "../rules";
import type { SeatState } from "../seat-reducer";
import type { SeatBooking } from "../types";
import { toneOf } from "./tone";

interface FlightProgressProps {
  booking: SeatBooking;
  state: SeatState;
}

/** The strip along the top of the pill: one bar per flight. */
export function FlightProgress({ booking, state }: FlightProgressProps) {
  const groupSize = booking.passengers.length;

  return (
    <ul
      aria-label="Seat progress by flight"
      className="flex gap-2 px-1.5 pb-2.5"
    >
      {booking.flights.map((flight, index) => {
        const count = countSeated(state.seats[index]);
        const isCurrent =
          state.phase === "choosing" && state.flightIndex === index;
        const isUpNext =
          state.phase === "handover" && index === state.flightIndex + 1;
        const isDone = count === groupSize && !isCurrent;
        const isLit = isCurrent || isUpNext;

        let textColor = "text-muted";
        if (isLit) textColor = "text-accent-text";
        else if (isDone) textColor = "text-done-text";

        return (
          <li
            key={flight.id}
            data-tone={toneOf(index)}
            aria-label={`Flight ${index + 1}, ${routeArrow(flight)}, ${count} of ${groupSize} seats${isCurrent ? ", choosing now" : ""}`}
            className="min-w-0 flex-1"
          >
            <div
              className={`mb-1 flex items-center justify-between gap-2 text-[11px] font-semibold tracking-[0.3px] whitespace-nowrap uppercase ${textColor}`}
            >
              <span className="truncate">
                {isDone && "✓ "}
                {index + 1} · {routeArrow(flight)}
              </span>
              <span>
                {isUpNext
                  ? "Up next"
                  : isDone
                    ? "Done"
                    : `${count}/${groupSize}`}
              </span>
            </div>
            <div
              className={`h-1.5 overflow-hidden rounded-full ${isLit ? "bg-accent-line" : "bg-panel"} ${isUpNext ? "ring-2 ring-accent-line" : ""}`}
            >
              <div
                className={`h-full rounded-full transition-[width] duration-300 ${isDone ? "bg-done" : "bg-accent"}`}
                style={{ width: `${(count / groupSize) * 100}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
