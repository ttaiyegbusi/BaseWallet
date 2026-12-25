import { describe, expect, it } from "vitest";
import { sampleDateOffers } from "@/features/flights/data/sample-offers";
import { buildSampleBooking } from "./data/sample-booking";
import { findSeat, totalFee } from "./rules";
import {
  canUseSameSeats,
  createInitialState,
  createSeatReducer,
  isEveryFlightComplete,
  isFlightOpen,
  type SeatAction,
  type SeatState,
} from "./seat-reducer";
import type { SeatBooking } from "./types";

const sampleBooking = buildSampleBooking(sampleDateOffers[2].offers[0]);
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

  it("gives the seat straight away, and Next moves to the next passenger", () => {
    expect(run([tap("4C")])).toMatchObject({
      passengerIndex: 0,
      seats: [["4C", null, null, null, null, null], expect.anything()],
    });
    expect(run([tap("4C"), next]).passengerIndex).toBe(1);
  });

  it("ignores seats that are taken or do not exist", () => {
    expect(run([tap("1B")])).toEqual(createInitialState(sampleBooking));
    expect(run([tap("99Z")])).toEqual(createInitialState(sampleBooking));
  });

  it("goes to the owner when a seat in the group is tapped", () => {
    const state = run([tap("4C"), next, tap("4C")]);
    expect(state.passengerIndex).toBe(0);
    expect(state.seats[0]).toEqual(["4C", null, null, null, null, null]);
  });

  it("lets a passenger change seat and frees the old one", () => {
    const state = run([tap("4C"), tap("5A"), next, tap("4C")]);
    expect(state.seats[0]).toEqual(["5A", "4C", null, null, null, null]);
  });

  it("skips passengers who already have a seat and wraps round", () => {
    const state = run([goTo(4), tap("6A"), next, tap("6B"), next]);
    expect(state.passengerIndex).toBe(0);
  });
});

describe("exit rows", () => {
  it("lets an adult sit there", () => {
    expect(run([tap("11C")]).seats[0][0]).toBe("11C");
  });

  it("stops a child and never gives them the seat", () => {
    const blocked = run([goTo(4), tap("11C")]);
    expect(blocked.blockedSeat).toBe("11C");
    expect(blocked.seats[0]).not.toContain("11C");
    expect(run([goTo(4), tap("11C"), next])).toEqual(blocked);
  });

  it("stops an infant too", () => {
    expect(run([goTo(5), tap("11C")]).blockedSeat).toBe("11C");
  });

  it("clears the message on another seat or passenger", () => {
    expect(run([goTo(4), tap("11C"), tap("12A")]).blockedSeat).toBeNull();
    expect(run([goTo(4), tap("11C"), goTo(0)]).blockedSeat).toBeNull();
  });

  it("keeps the seat a child already has", () => {
    const state = run([goTo(4), tap("12A"), tap("11C")]);
    expect(state.seats[0][4]).toBe("12A");
  });
});

describe("moving between flights", () => {
  it("keeps flight 2 closed until flight 1 is complete", () => {
    const state = run([tap("4C"), next, flight(1)]);
    expect(isFlightOpen(state, 1)).toBe(false);
    expect(state.flightIndex).toBe(0);
  });

  it("stays on flight 1 until Next is pressed after the last seat", () => {
    expect(run(pickAll.slice(0, -1))).toMatchObject({
      flightIndex: 0,
      passengerIndex: 5,
    });
    expect(run(pickAll)).toMatchObject({ flightIndex: 1, passengerIndex: 0 });
  });

  it("goes back from flight 2 to the last passenger on flight 1", () => {
    expect(run([...pickAll, back])).toMatchObject({
      flightIndex: 0,
      passengerIndex: 5,
    });
  });

  it("is complete once both flights are", () => {
    expect(isEveryFlightComplete(run(pickAll))).toBe(false);
    const state = run([...pickAll, ...pickAll]);
    expect(isEveryFlightComplete(state)).toBe(true);
    expect(state.flightIndex).toBe(1);
    expect(totalFee(sampleBooking, state.seats)).toBe(120_000);
  });
});

describe("coming back to the page", () => {
  it("carries on with the first passenger who has no seat", () => {
    const { seats } = run([...pickAll, tap("4C")]);
    expect(createInitialState(sampleBooking, seats)).toMatchObject({
      flightIndex: 1,
      passengerIndex: 1,
      seats,
    });
  });

  it("can clear every seat", () => {
    expect(run([...pickAll, { type: "clear" }])).toEqual(
      createInitialState(sampleBooking),
    );
  });
});

describe("use same seats", () => {
  const same: SeatAction = { type: "useSameSeats" };

  it("is offered only while flight 2 is empty", () => {
    expect(canUseSameSeats(run([]))).toBe(false);
    expect(canUseSameSeats(run(pickAll))).toBe(true);
    expect(canUseSameSeats(run([...pickAll, tap("4C")]))).toBe(false);
  });

  it("copies every seat", () => {
    const state = run([...pickAll, same]);
    expect(isEveryFlightComplete(state)).toBe(true);
    expect(state.seats[1]).toEqual(GROUP);
  });

  it("leaves a gap when a seat is taken on the other flight", () => {
    const booking = structuredClone(sampleBooking);
    findSeat(booking.flights[1], "5A")!.available = false;
    const state = run([...pickAll, same], booking);
    expect(state.seats[1]).toEqual(["4C", "4D", null, "5B", "12A", "12B"]);
    expect(state).toMatchObject({ flightIndex: 1, passengerIndex: 2 });
  });
});
