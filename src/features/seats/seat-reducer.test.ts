import { describe, expect, it } from "vitest";
import { sampleBooking } from "./data/sample-booking";
import { findSeat, totalFee } from "./rules";
import {
  createInitialState,
  createSeatReducer,
  isFlightOpen,
  isPendingBlocked,
  sameSeatsTarget,
  type SeatAction,
  type SeatState,
} from "./seat-reducer";
import type { SeatBooking } from "./types";

const GROUP = ["4C", "4D", "5A", "5B", "12A", "12B"];
const next: SeatAction = { type: "next" };
const back: SeatAction = { type: "back" };
const tap = (seatId: string): SeatAction => ({ type: "tapSeat", seatId });
const goTo = (passengerIndex: number): SeatAction => ({
  type: "goToPassenger",
  passengerIndex,
});
const flight = (flightIndex: number): SeatAction => ({
  type: "goToFlight",
  flightIndex,
});
const pickAll = GROUP.flatMap((id) => [tap(id), next]);

function run(
  actions: SeatAction[],
  booking: SeatBooking = sampleBooking,
): SeatState {
  return actions.reduce(
    createSeatReducer(booking),
    createInitialState(booking),
  );
}

describe("choosing seats", () => {
  it("does not move on until a seat is tapped", () => {
    expect(run([next])).toEqual(createInitialState(sampleBooking));
  });

  it("saves the tapped seat and moves to the next passenger", () => {
    const state = run([tap("4C"), next]);
    expect(state.seats[0][0]).toBe("4C");
    expect(state.passengerIndex).toBe(1);
    expect(state.pendingSeat).toBeNull();
  });

  it("ignores seats that are taken or do not exist", () => {
    expect(run([tap("1B")]).pendingSeat).toBeNull();
    expect(run([tap("99Z")]).pendingSeat).toBeNull();
  });

  it("goes to the owner when a seat in the group is tapped", () => {
    const state = run([tap("4C"), next, tap("4C")]);
    expect(state.passengerIndex).toBe(0);
    expect(state.seats[0]).toEqual(["4C", null, null, null, null, null]);
  });

  it("keeps the tapped seat when jumping to another passenger", () => {
    const state = run([tap("4C"), goTo(3)]);
    expect(state.seats[0][0]).toBe("4C");
    expect(state.passengerIndex).toBe(3);
  });

  it("lets a passenger change seat and frees the old one", () => {
    const state = run([tap("4C"), next, back, tap("5A"), next, tap("4C")]);
    expect(state.seats[0][0]).toBe("5A");
    expect(state.passengerIndex).toBe(1);
    expect(state.pendingSeat).toBe("4C");
  });

  it("skips passengers who already have a seat and wraps round", () => {
    const state = run([goTo(4), tap("6A"), next, tap("6B"), next]);
    expect(state.passengerIndex).toBe(0);
  });
});

describe("exit rows", () => {
  it("lets an adult sit there", () => {
    expect(run([tap("11C"), next]).seats[0][0]).toBe("11C");
  });

  it("stops a child and never saves the seat", () => {
    const blocked = run([goTo(4), tap("11C")]);
    expect(isPendingBlocked(sampleBooking, blocked)).toBe(true);

    for (const leave of [next, back, goTo(0), flight(0)]) {
      const state = run([goTo(4), tap("11C"), leave]);
      expect(state.seats[0]).not.toContain("11C");
    }
    expect(run([goTo(4), tap("11C"), next]).passengerIndex).toBe(4);
  });
});

describe("moving between flights", () => {
  it("keeps flight 2 closed until flight 1 is complete", () => {
    const state = run([tap("4C"), next, flight(1)]);
    expect(isFlightOpen(state, 1)).toBe(false);
    expect(state.flightIndex).toBe(0);
  });

  it("pauses on the handover, then starts flight 2", () => {
    const handover = run(pickAll);
    expect(handover.phase).toBe("handover");
    expect(handover.flightIndex).toBe(0);

    const started = run([...pickAll, next]);
    expect(started).toMatchObject({
      phase: "choosing",
      flightIndex: 1,
      passengerIndex: 0,
    });
  });

  it("goes back from flight 2 to the last passenger on flight 1", () => {
    expect(run([...pickAll, next, back])).toMatchObject({
      flightIndex: 0,
      passengerIndex: 5,
    });
  });

  it("finishes once both flights are complete", () => {
    const state = run([...pickAll, next, ...pickAll]);
    expect(state.phase).toBe("finished");
    expect(totalFee(sampleBooking, state.seats)).toBe(120_000);
  });
});

describe("use same seats", () => {
  const same: SeatAction = { type: "useSameSeats" };

  it("is offered only while the next flight is empty", () => {
    expect(sameSeatsTarget(run([]))).toBe(-1);
    expect(sameSeatsTarget(run(pickAll))).toBe(1);
    expect(sameSeatsTarget(run([...pickAll, next]))).toBe(1);
    expect(sameSeatsTarget(run([...pickAll, next, tap("4C"), next]))).toBe(-1);
  });

  it("copies every seat and finishes", () => {
    const state = run([...pickAll, same]);
    expect(state.phase).toBe("finished");
    expect(state.seats[1]).toEqual(GROUP);
  });

  it("leaves a gap when a seat is taken on the other flight", () => {
    const booking = structuredClone(sampleBooking);
    findSeat(booking.flights[1], "5A")!.available = false;
    const state = run([...pickAll, same], booking);
    expect(state.seats[1]).toEqual(["4C", "4D", null, "5B", "12A", "12B"]);
    expect(state).toMatchObject({
      phase: "choosing",
      flightIndex: 1,
      passengerIndex: 2,
    });
  });
});
