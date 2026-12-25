import {
  canSitIn,
  copyableSeats,
  findSeat,
  firstWithoutSeat,
  isComplete,
  type FlightSeats,
} from "./rules";
import type { SeatBooking } from "./types";

/**
 * choosing: a passenger is picking a seat.
 * handover: one flight is done and the next has not started.
 * finished: everyone has a seat on every flight.
 */
export type Phase = "choosing" | "handover" | "finished";

export interface SeatState {
  phase: Phase;
  flightIndex: number;
  passengerIndex: number;
  /** Tapped on the map, but not saved until the user moves on. */
  pendingSeat: string | null;
  /** seats[flightIndex][passengerIndex] */
  seats: FlightSeats[];
}

export type SeatAction =
  | { type: "tapSeat"; seatId: string }
  | { type: "goToPassenger"; passengerIndex: number }
  | { type: "goToFlight"; flightIndex: number }
  | { type: "useSameSeats" }
  | { type: "next" }
  | { type: "back" };

export function createInitialState(booking: SeatBooking): SeatState {
  return {
    phase: "choosing",
    flightIndex: 0,
    passengerIndex: 0,
    pendingSeat: null,
    seats: booking.flights.map(() => booking.passengers.map(() => null)),
  };
}

/** True when the tapped seat is not allowed for the current passenger. */
export function isPendingBlocked(
  booking: SeatBooking,
  state: SeatState,
): boolean {
  if (!state.pendingSeat) return false;
  const seat = findSeat(booking.flights[state.flightIndex], state.pendingSeat);
  return !seat || !canSitIn(booking.passengers[state.passengerIndex], seat);
}

/** A flight opens once every flight before it is complete. */
export function isFlightOpen(state: SeatState, flightIndex: number): boolean {
  return state.seats.slice(0, flightIndex).every(isComplete);
}

/** The flight that "Use same seats" would fill, or -1 if there is none. */
export function sameSeatsTarget(state: SeatState): number {
  if (state.phase === "finished") return -1;
  const target =
    state.phase === "handover" ? state.flightIndex + 1 : state.flightIndex;
  const isEmpty = state.seats[target]?.every((seat) => seat === null);
  return target > 0 && isEmpty ? target : -1;
}

/** Saves the tapped seat, or drops it if the passenger can't sit there. */
function savePending(booking: SeatBooking, state: SeatState): SeatState {
  if (!state.pendingSeat) return state;
  if (isPendingBlocked(booking, state)) return { ...state, pendingSeat: null };
  const seats = state.seats.map((flight) => [...flight]);
  seats[state.flightIndex][state.passengerIndex] = state.pendingSeat;
  return { ...state, seats, pendingSeat: null };
}

function openFlight(state: SeatState, flightIndex: number): SeatState {
  return {
    ...state,
    phase: "choosing",
    flightIndex,
    passengerIndex: Math.max(0, firstWithoutSeat(state.seats[flightIndex])),
    pendingSeat: null,
  };
}

function goNext(booking: SeatBooking, state: SeatState): SeatState {
  if (state.phase === "finished") return state;
  if (state.phase === "handover") {
    return openFlight(state, state.flightIndex + 1);
  }
  if (isPendingBlocked(booking, state)) return state;

  const saved = savePending(booking, state);
  const current = saved.seats[saved.flightIndex];
  if (!current[saved.passengerIndex]) return state;

  const waiting = firstWithoutSeat(current, saved.passengerIndex + 1);
  if (waiting !== -1) return { ...saved, passengerIndex: waiting };
  return {
    ...saved,
    phase: saved.seats.every(isComplete) ? "finished" : "handover",
  };
}

function goBack(booking: SeatBooking, state: SeatState): SeatState {
  if (state.phase !== "choosing") return { ...state, phase: "choosing" };

  const saved = savePending(booking, state);
  if (saved.passengerIndex > 0) {
    return { ...saved, passengerIndex: saved.passengerIndex - 1 };
  }
  if (saved.flightIndex > 0) {
    return {
      ...saved,
      flightIndex: saved.flightIndex - 1,
      passengerIndex: booking.passengers.length - 1,
    };
  }
  return state;
}

function tapSeat(
  booking: SeatBooking,
  state: SeatState,
  seatId: string,
): SeatState {
  const owner = state.seats[state.flightIndex].indexOf(seatId);
  if (owner !== -1 && owner !== state.passengerIndex) {
    return {
      ...savePending(booking, state),
      phase: "choosing",
      passengerIndex: owner,
    };
  }
  if (!findSeat(booking.flights[state.flightIndex], seatId)?.available) {
    return state;
  }
  return {
    ...state,
    phase: "choosing",
    // Tapping the seat they already have cancels an unsaved change.
    pendingSeat: owner === state.passengerIndex ? null : seatId,
  };
}

function copySeatsAcross(booking: SeatBooking, state: SeatState): SeatState {
  const target = sameSeatsTarget(state);
  if (target === -1) return state;
  const seats = [...state.seats];
  seats[target] = copyableSeats(booking, seats[target - 1], target);
  const copied = openFlight({ ...state, seats }, target);
  if (!isComplete(seats[target])) return copied;
  return {
    ...copied,
    passengerIndex: booking.passengers.length - 1,
    phase: seats.every(isComplete) ? "finished" : "handover",
  };
}

export function createSeatReducer(booking: SeatBooking) {
  return function seatReducer(state: SeatState, action: SeatAction): SeatState {
    switch (action.type) {
      case "tapSeat":
        return tapSeat(booking, state, action.seatId);
      case "goToPassenger":
        return {
          ...savePending(booking, state),
          phase: "choosing",
          passengerIndex: action.passengerIndex,
        };
      case "goToFlight": {
        const saved = savePending(booking, state);
        return isFlightOpen(saved, action.flightIndex)
          ? openFlight(saved, action.flightIndex)
          : state;
      }
      case "useSameSeats":
        return copySeatsAcross(booking, state);
      case "next":
        return goNext(booking, state);
      case "back":
        return goBack(booking, state);
    }
  };
}
