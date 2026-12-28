import { describe, expect, it } from "vitest";
import { sampleOffers } from "@/features/flights/data/sample-offers";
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

const sampleBooking = buildSampleBooking(
  sampleOffers({
    flights: [
      { from: "LOS", to: "LHR", date: "2026-11-13" },
      { from: "LHR", to: "LOS", date: "2026-11-15" },
    ],
    cabin: "economy",
    group: { adult: 3, child: 2, infant: 1 },
    checkedBags: 0,
  })[0],
);
const GROUP = ["4C", "4D", "5A", "10B", "12A", "12B"];
const next: SeatAction = { type: "next" };
const back: SeatAction = { type: "back" };
const pick = (seatId: string): SeatAction => ({ type: "pickSeat", seatId });
const remove = (seatId: string): SeatAction => ({ type: "removeSeat", seatId });
const goTo = (passengerIndex: number): SeatAction => ({
  type: "goToPassenger",
  passengerIndex,
});
const flight = (flightIndex: number): SeatAction => ({
  type: "goToFlight",
  flightIndex,
});
const pickAll = GROUP.map(pick);
const finish = [...pickAll, next];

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
  it("does not move on with Next until there is a seat", () => {
    expect(run([next])).toEqual(createInitialState(sampleBooking));
  });

  it("gives the seat and moves to the next passenger", () => {
    expect(run([pick("4C")])).toMatchObject({
      passengerIndex: 1,
      seats: [["4C", null, null, null, null, null], expect.anything()],
    });
  });

  it("ignores seats that are taken or do not exist", () => {
    expect(run([pick("1B")])).toEqual(createInitialState(sampleBooking));
    expect(run([pick("99Z")])).toEqual(createInitialState(sampleBooking));
  });

  it("never gives one seat to two people", () => {
    const state = run([pick("4C"), pick("4C")]);
    expect(state.passengerIndex).toBe(1);
    expect(state.seats[0]).toEqual(["4C", null, null, null, null, null]);
  });

  it("lets a passenger change seat and frees the old one", () => {
    const state = run([pick("4C"), goTo(0), pick("5A"), pick("4C")]);
    expect(state.seats[0]).toEqual(["5A", "4C", null, null, null, null]);
  });

  it("skips passengers who already have a seat and wraps round", () => {
    const state = run([goTo(4), pick("6A"), pick("6C")]);
    expect(state.passengerIndex).toBe(0);
  });
});

describe("removing a seat", () => {
  it("frees it and goes to whoever had it", () => {
    const state = run([pick("4C"), pick("4D"), remove("4C")]);
    expect(state.passengerIndex).toBe(0);
    expect(state.seats[0]).toEqual([null, "4D", null, null, null, null]);
  });

  it("ignores seats nobody in the group has", () => {
    expect(run([remove("4C")])).toEqual(createInitialState(sampleBooking));
  });

  it("closes flight 2 again until flight 1 is complete", () => {
    const state = run([...finish, flight(0), remove("5A")]);
    expect(isFlightOpen(state, 1)).toBe(false);
    expect(run([...finish, flight(0), remove("5A"), pick("5A"), next])).toEqual(
      run(finish),
    );
  });
});

describe("exit rows", () => {
  it("lets an adult sit there", () => {
    expect(run([pick("11C")]).seats[0][0]).toBe("11C");
  });

  it("never gives the seat to a child or an infant", () => {
    for (const passengerIndex of [4, 5]) {
      const start = run([goTo(passengerIndex)]);
      expect(run([goTo(passengerIndex), pick("11C")])).toEqual(start);
    }
  });
});

describe("moving between flights", () => {
  it("keeps flight 2 closed until flight 1 is complete", () => {
    const state = run([pick("4C"), flight(1)]);
    expect(isFlightOpen(state, 1)).toBe(false);
    expect(state.flightIndex).toBe(0);
  });

  it("stays on flight 1 until Next is pressed after the last seat", () => {
    expect(run(pickAll)).toMatchObject({
      flightIndex: 0,
      passengerIndex: 5,
    });
    expect(run(finish)).toMatchObject({ flightIndex: 1, passengerIndex: 0 });
  });

  it("goes back from flight 2 to the last passenger on flight 1", () => {
    expect(run([...finish, back])).toMatchObject({
      flightIndex: 0,
      passengerIndex: 5,
    });
  });

  it("is complete once both flights are", () => {
    expect(isEveryFlightComplete(run(finish))).toBe(false);
    const state = run([...finish, ...pickAll]);
    expect(isEveryFlightComplete(state)).toBe(true);
    expect(state.flightIndex).toBe(1);
    expect(totalFee(sampleBooking, state.seats)).toBe(120_000);
  });
});

describe("coming back to the page", () => {
  it("carries on with the first passenger who has no seat", () => {
    const { seats } = run([...finish, pick("4C")]);
    expect(createInitialState(sampleBooking, seats)).toMatchObject({
      flightIndex: 1,
      passengerIndex: 1,
      seats,
    });
  });

  it("can clear every seat", () => {
    expect(run([...finish, { type: "clear" }])).toEqual(
      createInitialState(sampleBooking),
    );
  });
});

describe("use same seats", () => {
  const same: SeatAction = { type: "useSameSeats" };

  it("is offered only while flight 2 is empty", () => {
    expect(canUseSameSeats(run([]))).toBe(false);
    expect(canUseSameSeats(run(finish))).toBe(true);
    expect(canUseSameSeats(run([...finish, pick("4C")]))).toBe(false);
  });

  it("copies every seat", () => {
    const state = run([...finish, same]);
    expect(isEveryFlightComplete(state)).toBe(true);
    expect(state.seats[1]).toEqual(GROUP);
  });

  it("leaves a gap when a seat is taken on the other flight", () => {
    const booking = structuredClone(sampleBooking);
    findSeat(booking.flights[1], "5A")!.available = false;
    const state = run([...finish, same], booking);
    expect(state.seats[1]).toEqual(["4C", "4D", null, "10B", "12A", "12B"]);
    expect(state).toMatchObject({ flightIndex: 1, passengerIndex: 2 });
  });
});
