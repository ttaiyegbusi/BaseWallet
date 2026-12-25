import type { Dispatch } from "react";
import { formatSeatFee, kindName, passengerType, routeCodes } from "../format";
import { findSeat } from "../rules";
import {
  isPendingBlocked,
  type SeatAction,
  type SeatState,
} from "../seat-reducer";
import type { Passenger, SeatBooking, SeatKind } from "../types";
import { Panel } from "./panel";
import { PersonIcon } from "./person-icon";

interface PassengerListProps {
  booking: SeatBooking;
  state: SeatState;
  dispatch: Dispatch<SeatAction>;
}

/** Children show their age, since it decides where they can sit. */
function describe(passenger: Passenger, kind: SeatKind, price: number): string {
  const fee = formatSeatFee(price);
  const seat = `${kindName[kind]}, ${price === 0 ? fee.toLowerCase() : fee}`;
  return passenger.type === "child"
    ? `${passengerType(passenger)} · ${seat}`
    : seat;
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
    <Panel
      title="Passengers"
      note={`Flight ${state.flightIndex + 1} of ${booking.flights.length} · ${routeCodes(flight)}`}
    >
      <ul className="flex flex-col gap-[3px]">
        {booking.passengers.map((passenger, index) => {
          const isCurrent =
            index === state.passengerIndex && state.phase === "choosing";
          const seatId =
            (isCurrent && allowedPending) ||
            state.seats[state.flightIndex][index];
          const seat = seatId ? findSeat(flight, seatId) : undefined;
          // Everyone's fare includes a standard seat until they pick another.
          const kind = seat?.kind ?? "standard";
          return (
            <li key={passenger.id}>
              <button
                type="button"
                aria-current={isCurrent}
                onClick={() =>
                  dispatch({ type: "goToPassenger", passengerIndex: index })
                }
                className={`flex h-[55px] w-full items-center gap-2 rounded-[14px] border px-3 text-left transition-colors ${
                  isCurrent
                    ? "border-accent bg-accent-soft"
                    : "border-white bg-white"
                }`}
              >
                <span
                  className={`flex size-7 shrink-0 items-center justify-center rounded-full ${isCurrent ? "" : "bg-canvas"}`}
                >
                  <PersonIcon className="h-3" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate leading-5 font-medium">
                    {passenger.fullName}
                  </span>
                  <span className="block text-xs leading-[18px] text-muted">
                    {describe(passenger, kind, booking.prices[kind])}
                  </span>
                </span>
                <span
                  className={`font-medium ${seat ? "text-accent-text" : "text-danger"}`}
                >
                  {seatId ?? "No Seat"}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
