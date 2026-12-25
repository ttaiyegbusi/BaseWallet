import { type Dispatch, useState } from "react";
import { routeName } from "../format";
import { countSeated } from "../rules";
import { isFlightOpen, type SeatAction, type SeatState } from "../seat-reducer";
import type { Seat, SeatBooking } from "../types";
import { SeatButton } from "./seat-button";
import { toneOf } from "./tone";

const GRID =
  "grid grid-cols-[repeat(3,var(--seat))_var(--aisle)_repeat(3,var(--seat))] items-center gap-x-(--seat-gap)";

interface SeatMapProps {
  booking: SeatBooking;
  state: SeatState;
  dispatch: Dispatch<SeatAction>;
}

export function SeatMap({ booking, state, dispatch }: SeatMapProps) {
  const [hoveredSeat, setHoveredSeat] = useState<string | null>(null);
  const flight = booking.flights[state.flightIndex];
  const seated = state.seats[state.flightIndex];
  const passenger = booking.passengers[state.passengerIndex];

  function renderSeat(seat: Seat) {
    const ownerIndex = seated.indexOf(seat.id);
    const isCurrentOwner = ownerIndex === state.passengerIndex;
    // While someone is changing seat, the one they had shows as free.
    const isReleased = isCurrentOwner && state.pendingSeat !== null;
    return (
      <SeatButton
        key={seat.id}
        seat={seat}
        price={booking.prices[seat.kind]}
        passenger={passenger}
        owner={
          ownerIndex === -1 || isReleased
            ? undefined
            : booking.passengers[ownerIndex]
        }
        isPending={state.pendingSeat === seat.id}
        showTooltip={hoveredSeat === seat.id && state.phase === "choosing"}
        onHover={setHoveredSeat}
        onTap={() => {
          setHoveredSeat(null);
          dispatch({ type: "tapSeat", seatId: seat.id });
        }}
      />
    );
  }

  return (
    <section
      aria-label={`Seat map, ${routeName(flight)}`}
      className="flex w-full max-w-[620px] flex-col items-center rounded-t-[140px] rounded-b-[28px] bg-white pt-16 pb-10 [--aisle:28px] [--seat-gap:6px] [--seat:40px] sm:rounded-t-[300px] sm:[--aisle:44px] sm:[--seat-gap:12px] sm:[--seat:46px]"
    >
      <div
        role="group"
        aria-label="Flights"
        className="flex w-[calc(100%-24px)] max-w-[480px] gap-1 rounded-[30px] bg-well p-1"
      >
        {booking.flights.map((item, index) => {
          const isCurrent = index === state.flightIndex;
          const isOpen = isFlightOpen(state, index);
          return (
            <button
              key={item.id}
              type="button"
              data-tone={toneOf(index)}
              aria-pressed={isCurrent}
              disabled={!isOpen}
              title={isOpen ? undefined : `Finish flight ${index} first`}
              onClick={() =>
                dispatch({ type: "goToFlight", flightIndex: index })
              }
              className={`min-h-[58px] flex-1 rounded-[26px] transition-colors ${
                isCurrent ? "bg-white shadow-[0_2px_8px_rgb(20_39_63/0.1)]" : ""
              }`}
            >
              <span
                className={`block text-xs font-semibold ${isCurrent ? "text-accent-text" : "text-muted"}`}
              >
                Flight {index + 1} of {booking.flights.length} ·{" "}
                {countSeated(state.seats[index])}/{booking.passengers.length}{" "}
                seats
              </span>
              <span className="block text-[15px] font-bold">
                {routeName(item)}
              </span>
            </button>
          );
        })}
      </div>

      <div
        aria-hidden="true"
        className={`${GRID} mt-7.5 text-center text-sm font-semibold text-body`}
      >
        <span>A</span>
        <span>B</span>
        <span>C</span>
        <span />
        <span>D</span>
        <span>E</span>
        <span>F</span>
      </div>
      <div className="mt-2.5 flex flex-col gap-2.5">
        {flight.rows.map((row) => (
          <div key={row.number}>
            {row.isExitRow && (
              <div
                aria-hidden="true"
                className="mt-0.5 mb-1.5 flex justify-between text-[11px] font-bold text-[#b4483f] sm:-mx-[22px]"
              >
                <span>‹ EXIT</span>
                <span>EXIT ›</span>
              </div>
            )}
            <div className={GRID}>
              {row.left.map(renderSeat)}
              <span
                aria-hidden="true"
                className="text-center text-[15px] font-semibold text-body"
              >
                {row.number}
              </span>
              {row.right.map(renderSeat)}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
