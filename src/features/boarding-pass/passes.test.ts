import { describe, expect, it } from "vitest";
import { getOffer } from "@/features/flights/data/get-offers";
import { getSeatBooking } from "@/features/seats/data/get-seat-booking";
import { bookingCode, buildPasses } from "./passes";

const REFERENCE =
  "virgin-atlantic_los-lhr-2027-03-12_lhr-los-2027-03-19_economy_2-1-0_1";

async function samplePasses() {
  const offer = (await getOffer(REFERENCE))!;
  const { passengers } = (await getSeatBooking(REFERENCE))!;
  return {
    offer,
    passengers,
    passes: buildPasses(offer, passengers, [
      ["4A", "4B", null],
      ["9C", null, null],
    ]),
  };
}

describe("buildPasses", () => {
  it("makes one for every traveller on every flight", async () => {
    const { passengers, passes } = await samplePasses();
    expect(passes).toHaveLength(2);
    for (const flight of passes) expect(flight).toHaveLength(passengers.length);
    const ids = passes.flat().map((pass) => pass.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("turns the route round on the way back", async () => {
    const { passes } = await samplePasses();
    expect([passes[0][0].from.code, passes[0][0].to.code]).toEqual([
      "LOS",
      "LHR",
    ]);
    expect([passes[1][0].from.code, passes[1][0].to.code]).toEqual([
      "LHR",
      "LOS",
    ]);
  });

  it("gives each traveller the seat they chose, if any", async () => {
    const { passes } = await samplePasses();
    expect(passes[0].map((pass) => pass.seat)).toEqual(["4A", "4B", null]);
    expect(passes[1].map((pass) => pass.seat)).toEqual(["9C", null, null]);
  });

  it("still works when no seats were chosen", async () => {
    const { offer, passengers } = await samplePasses();
    expect(buildPasses(offer, passengers, [])[1][0].seat).toBeNull();
  });
});

describe("bookingCode", () => {
  it("is always the same six letters and numbers for a booking", () => {
    expect(bookingCode(REFERENCE)).toMatch(/^[A-HJ-NP-Z2-9]{6}$/);
    expect(bookingCode(REFERENCE)).toBe(bookingCode(REFERENCE));
    expect(bookingCode(REFERENCE)).not.toBe(bookingCode(`${REFERENCE}x`));
  });
});
