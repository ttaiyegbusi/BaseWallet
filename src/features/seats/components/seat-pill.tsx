import { type Dispatch, useId, useState } from "react";
import { formatNaira, routeName } from "../format";
import { countSeated, firstWithoutSeat, isComplete, totalFee } from "../rules";
import {
  isPendingBlocked,
  type SeatAction,
  type SeatState,
} from "../seat-reducer";
import type { SeatBooking } from "../types";
import { CurrentChip } from "./current-chip";
import { FlightProgress } from "./flight-progress";
import { FlightSeatList } from "./flight-seat-list";
import { SameSeatsOffer } from "./same-seats-offer";

interface SeatPillProps {
  booking: SeatBooking;
  state: SeatState;
  dispatch: Dispatch<SeatAction>;
  onReview: () => void;
}

function nextButtonLabel(booking: SeatBooking, state: SeatState): string {
  const { phase, flightIndex, passengerIndex, seats } = state;
  if (phase === "finished") return "Review seats";
  if (phase === "handover") {
    return `Start ${routeName(booking.flights[flightIndex + 1])} ✈`;
  }
  // Treat the current passenger as seated, since Next needs them to be.
  const afterThis = seats[flightIndex].map((seat, index) =>
    index === passengerIndex ? (seat ?? "current") : seat,
  );
  const waiting = firstWithoutSeat(afterThis, passengerIndex + 1);
  if (waiting !== -1) return `Next: ${booking.passengers[waiting].firstName}`;
  const othersComplete = seats.every(
    (flight, index) => index === flightIndex || isComplete(flight),
  );
  return othersComplete ? "Done" : `Finish flight ${flightIndex + 1}`;
}

function PersonIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-[18px] fill-[#5b6b80]"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z" />
    </svg>
  );
}

export function SeatPill({
  booking,
  state,
  dispatch,
  onReview,
}: SeatPillProps) {
  const [expanded, setExpanded] = useState(false);
  const detailsId = useId();
  const { phase, flightIndex, passengerIndex, pendingSeat } = state;
  const seated = state.seats[flightIndex];
  const isChoosing = phase === "choosing";

  const canGoBack = !isChoosing || flightIndex > 0 || passengerIndex > 0;
  const hasSeat = pendingSeat !== null || seated[passengerIndex] !== null;
  const canGoNext =
    !isChoosing || (hasSeat && !isPendingBlocked(booking, state));

  return (
    <div className="pointer-events-none fixed inset-x-2 bottom-3 z-20 flex flex-col items-center gap-2.5 *:pointer-events-auto md:bottom-[22px]">
      <SameSeatsOffer
        booking={booking}
        state={state}
        onAccept={() => dispatch({ type: "useSameSeats" })}
      />

      <section
        aria-label="Passenger seat picker"
        className={`w-full bg-white px-2.5 pt-1.5 pb-2.5 shadow-pill ${
          expanded
            ? "rounded-[28px] md:w-[820px] md:max-w-full"
            : "rounded-[28px] md:w-auto md:rounded-[40px]"
        }`}
      >
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={detailsId}
          aria-label={
            expanded
              ? "Hide all passengers"
              : "Show all passengers and their seats"
          }
          onClick={() => setExpanded(!expanded)}
          className="mx-auto mb-1 block h-6 w-24 rounded-full"
        >
          <span
            aria-hidden="true"
            className="mx-auto block h-[5px] w-10 rounded-full bg-line-strong"
          />
        </button>

        <FlightProgress booking={booking} state={state} />

        <div id={detailsId} hidden={!expanded}>
          <div className="mb-2 max-h-[45dvh] overflow-y-auto border-b border-line px-2 pt-1 pb-3">
            <div className="grid gap-4 md:grid-cols-2">
              {booking.flights.map((flight, index) => (
                <FlightSeatList
                  key={flight.id}
                  booking={booking}
                  flightIndex={index}
                  seats={state.seats[index]}
                />
              ))}
            </div>
            <div className="mt-2 flex justify-between text-sm">
              <span className="text-muted">
                {countSeated(state.seats.flat())} of{" "}
                {booking.passengers.length * booking.flights.length} seats
                chosen
              </span>
              <strong>
                Seat fee {formatNaira(totalFee(booking, state.seats))}
              </strong>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 md:flex-nowrap">
          <CurrentChip booking={booking} state={state} />
          <ul className="flex gap-1.5">
            {booking.passengers.map((passenger, index) => {
              if (isChoosing && index === passengerIndex) return null;
              const seatId = seated[index];
              const label = `${passenger.fullName}, ${seatId ? `seat ${seatId}` : "no seat yet"}`;
              return (
                <li key={passenger.id}>
                  <button
                    type="button"
                    aria-label={label}
                    title={label}
                    onClick={() =>
                      dispatch({ type: "goToPassenger", passengerIndex: index })
                    }
                    className={`flex size-11 items-center justify-center rounded-full border-2 text-[11px] font-bold text-white transition-colors ${
                      seatId ? "border-accent bg-accent" : "border-line bg-well"
                    }`}
                  >
                    {seatId ?? <PersonIcon />}
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="flex w-full gap-2 md:ml-auto md:w-auto">
            <button
              type="button"
              disabled={!canGoBack}
              onClick={() => dispatch({ type: "back" })}
              className="min-h-12 rounded-full border-[1.5px] border-accent bg-white px-5.5 text-[15px] font-semibold text-accent-text disabled:border-line disabled:text-faint"
            >
              Back
            </button>
            <button
              type="button"
              disabled={!canGoNext}
              onClick={() =>
                phase === "finished" ? onReview() : dispatch({ type: "next" })
              }
              className="min-h-12 min-w-[150px] flex-1 rounded-full bg-accent px-5.5 text-[15px] font-bold whitespace-nowrap text-white disabled:bg-line disabled:text-faint"
            >
              {nextButtonLabel(booking, state)}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
