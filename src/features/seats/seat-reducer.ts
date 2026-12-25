import {
  canSitIn,
  copyableSeats,
  findSeat,
  firstWithoutSeat,
  isComplete,
  type FlightSeats,
} from "./rules";
import type { SeatBooking } from "./types";

export interface SeatState {
  flightIndex: number;
  passengerIndex: number;
  /** seats[flightIndex][passengerIndex] */
  seats: FlightSeats[];
}

export type SeatAction =
  | { type: "pickSeat"; seatId: string }
  | { type: "removeSeat"; seatId: string }
  | { type: "goToPassenger"; passengerIndex: number }
  | { type: "goToFlight"; flightIndex: number }
  | { type: "useSameSeats" }
  | { type: "next" }
  | { type: "back" }
  | { type: "clear" };

/** Pass the seats chosen earlier to carry on where the user left off. */
export function createInitialState(
  booking: SeatBooking,
  savedSeats?: FlightSeats[],
): SeatState {
  const seats =
    savedSeats ?? booking.flights.map(() => booking.passengers.map(() => null));
  const flightIndex = Math.max(
    0,
    seats.findIndex((flightSeats) => !isComplete(flightSeats)),
  );
  return {
    flightIndex,
    passengerIndex: Math.max(0, firstWithoutSeat(seats[flightIndex])),
    seats,
  };
}

/** A flight opens once every flight before it is complete. */
export function isFlightOpen(state: SeatState, flightIndex: number): boolean {
  return state.seats.slice(0, flightIndex).every(isComplete);
}

export function isEveryFlightComplete(state: SeatState): boolean {
  return state.seats.every(isComplete);
}

/** "Use same seats" is offered while a later flight is still empty. */
export function canUseSameSeats(state: SeatState): boolean {
  return (
    state.flightIndex > 0 &&
    state.seats[state.flightIndex].every((seat) => seat === null)
  );
}

function openPassenger(state: SeatState, passengerIndex: number): SeatState {
  return { ...state, passengerIndex };
}

function openFlight(state: SeatState, flightIndex: number): SeatState {
  const passengerIndex = Math.max(
    0,
    firstWithoutSeat(state.seats[flightIndex]),
  );
  return openPassenger({ ...state, flightIndex }, passengerIndex);
}

function withFlightSeats(
  state: SeatState,
  flightSeats: FlightSeats,
): SeatState {
  return {
    ...state,
    seats: state.seats.map((seats, index) =>
      index === state.flightIndex ? flightSeats : seats,
    ),
  };
}

function goNext(state: SeatState): SeatState {
  const current = state.seats[state.flightIndex];
  if (!current[state.passengerIndex]) return state;

  const waiting = firstWithoutSeat(current, state.passengerIndex + 1);
  if (waiting !== -1) return openPassenger(state, waiting);
  const nextFlight = state.seats.findIndex((seats) => !isComplete(seats));
  return nextFlight === -1 ? state : openFlight(state, nextFlight);
}

function goBack(booking: SeatBooking, state: SeatState): SeatState {
  if (state.passengerIndex > 0) {
    return openPassenger(state, state.passengerIndex - 1);
  }
  if (state.flightIndex > 0) {
    return openPassenger(
      { ...state, flightIndex: state.flightIndex - 1 },
      booking.passengers.length - 1,
    );
  }
  return state;
}

/** Gives the seat to the current passenger, then moves to whoever is waiting. */
function pickSeat(
  booking: SeatBooking,
  state: SeatState,
  seatId: string,
): SeatState {
  const { flightIndex, passengerIndex } = state;
  const current = state.seats[flightIndex];
  const seat = findSeat(booking.flights[flightIndex], seatId);
  if (!seat?.available || current.includes(seatId)) return state;
  if (!canSitIn(booking.passengers[passengerIndex], seat)) return state;

  const updated = current.with(passengerIndex, seatId);
  const waiting = firstWithoutSeat(updated, passengerIndex + 1);
  return openPassenger(
    withFlightSeats(state, updated),
    // Stay here once everyone is seated, so the flight can be reviewed.
    waiting === -1 ? passengerIndex : waiting,
  );
}

/** Frees the seat, and goes to whoever had it so they can pick another. */
function removeSeat(state: SeatState, seatId: string): SeatState {
  const current = state.seats[state.flightIndex];
  const owner = current.indexOf(seatId);
  if (owner === -1) return state;
  return openPassenger(
    withFlightSeats(state, current.with(owner, null)),
    owner,
  );
}

function copySeatsAcross(booking: SeatBooking, state: SeatState): SeatState {
  if (!canUseSameSeats(state)) return state;
  const copied = copyableSeats(
    booking,
    state.seats[state.flightIndex - 1],
    state.flightIndex,
  );
  return openFlight(withFlightSeats(state, copied), state.flightIndex);
}

export function createSeatReducer(booking: SeatBooking) {
  return function seatReducer(state: SeatState, action: SeatAction): SeatState {
    switch (action.type) {
      case "pickSeat":
        return pickSeat(booking, state, action.seatId);
      case "removeSeat":
        return removeSeat(state, action.seatId);
      case "goToPassenger":
        return openPassenger(state, action.passengerIndex);
      case "goToFlight":
        return isFlightOpen(state, action.flightIndex)
          ? openFlight(state, action.flightIndex)
          : state;
      case "useSameSeats":
        return copySeatsAcross(booking, state);
      case "next":
        return goNext(state);
      case "back":
        return goBack(booking, state);
      case "clear":
        return createInitialState(booking);
    }
  };
}
