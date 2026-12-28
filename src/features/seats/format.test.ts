import { expect, it } from "vitest";
import { everyoneSeated } from "./format";
import type { SeatBooking } from "./types";

it("says who has a seat, and where", () => {
  const say = (passengerCount: number, flightCount: number) =>
    everyoneSeated({
      passengers: Array(passengerCount).fill({ fullName: "Ngozi Shali Obi" }),
      flights: Array(flightCount).fill({}),
    } as SeatBooking);
  expect(say(3, 2)).toBe("All 3 travellers have seats on both flights");
  expect(say(2, 1)).toBe("Both travellers have seats on this flight");
  expect(say(1, 2)).toBe("Ngozi Shali Obi has a seat on both flights");
});
