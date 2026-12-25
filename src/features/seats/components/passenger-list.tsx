import type { Dispatch } from "react";
import { formatSeatFee, kindName, passengerType, routeName } from "../format";
import { findSeat } from "../rules";
import {
  isPendingBlocked,
  type SeatAction,
  type SeatState,
} from "../seat-reducer";
import type { SeatBooking } from "../types";

interface PassengerListProps {
  booking: SeatBooking;
  state: SeatState;
  dispatch: Dispatch<SeatAction>;
}

export function PassengerList({
  booking,
  state,
  dispatch,
}: PassengerListProps) {
  const flight = booking.flights[state.flightIndex];
  const allowedPending = isPendingBlocked(booking, state)
    ? null
    : state.pendingSeat;

  return (
    <section className="rounded-[20px] bg-white px-3 pt-4.5 pb-3">
      <div className="mb-2 flex items-baseline justify-between px-2">
        <h2 className="text-[17px] font-bold">Passengers</h2>
        <span className="text-[13px] font-semibold text-accent-text">
          {routeName(flight)}
        </span>
      </div>
      <ul className="flex flex-col gap-1">
        {booking.passengers.map((passenger, index) => {
          const isCurrent =
            index === state.passengerIndex && state.phase === "choosing";
          const seatId =
            (isCurrent && allowedPending) ||
            state.seats[state.flightIndex][index];
          const seat = seatId ? findSeat(flight, seatId) : undefined;
          return (
            <li key={passenger.id}>
              <button
                type="button"
                aria-current={isCurrent}
                onClick={() =>
                  dispatch({ type: "goToPassenger", passengerIndex: index })
                }
                className={`flex w-full items-center gap-3 rounded-[14px] border-[1.5px] p-2.5 text-left transition-colors ${
                  isCurrent
                    ? "border-accent bg-accent-soft"
                    : "border-transparent bg-canvas"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`flex size-8.5 items-center justify-center rounded-full text-xs font-bold ${
                    seat ? "bg-accent text-white" : "bg-line text-body"
                  }`}
                >
                  {passenger.initials}
                </span>
                <span className="flex-1">
                  <span className="block text-[15px] font-semibold">
                    {passenger.fullName}
                  </span>
                  <span className="block text-[13px] text-muted">
                    {passengerType(passenger)}
                    {seat &&
                      ` · ${kindName[seat.kind]}, ${formatSeatFee(booking.prices[seat.kind]).toLowerCase()}`}
                  </span>
                </span>
                <span
                  className={`text-[15px] font-bold ${seat ? "text-accent-text" : "text-danger-text"}`}
                >
                  {seatId ?? "No seat"}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
