import { describe, expect, it } from "vitest";
import {
  bagPrices,
  type BookingChanges,
  noChanges,
  refundFor,
  withChanges,
} from "./changes";
import { getBookingSeats } from "./data/get-booking-seats";
import { sampleBookings } from "./data/sample-bookings";
import { sampleFees } from "./data/sample-fees";
import { validateNameRequest } from "./name-request";

const booking = (reference: string) =>
  sampleBookings.find((item) => item.reference === reference)!;
const lagos = booking("K3RM9A");

describe("bagPrices", () => {
  it("charges for every bag on every flight", () => {
    expect(bagPrices(lagos, sampleFees, 0).online).toBe(0);
    expect(bagPrices(lagos, sampleFees, 1)).toEqual({
      online: 45_000,
      airport: 95_000,
    });
    const oneWay = { ...lagos, returnJourney: null };
    expect(bagPrices(oneWay, sampleFees, 2).online).toBe(45_000);
  });
});

describe("refundFor", () => {
  const refund = async (item: typeof lagos, bagFee = 0) =>
    refundFor(item, sampleFees, await getBookingSeats(item), bagFee);

  it("takes every fee off what was paid", async () => {
    // The design's own numbers: ₦3,720,000 paid, with ₦50,000 of seats.
    const seatBooking = await getBookingSeats(lagos);
    const priced = {
      ...seatBooking,
      prices: { standard: 25_000, comfort: 25_000, exit: 25_000 },
    };
    const paid = {
      ...lagos,
      payment: { ...lagos.payment, amount: 3_720_000 },
    } as typeof lagos;
    expect(refundFor(paid, sampleFees, priced, 0)).toEqual({
      paid: 3_720_000,
      cancellationFee: 690_000,
      seatFee: 50_000,
      bagFee: 0,
      refund: 2_980_000,
    });
  });

  it("doesn't give back bag fees", async () => {
    const before = await refund(lagos);
    const after = await refund(lagos, 45_000);
    expect(after?.paid).toBe(before!.paid + 45_000);
    expect(after?.refund).toBe(before?.refund);
  });

  it("never goes below nothing", async () => {
    const cheap = {
      ...lagos,
      payment: { ...lagos.payment, amount: 100_000 },
    } as typeof lagos;
    const result = (await refund(cheap))!;
    expect(result.refund).toBe(0);
    expect(result.cancellationFee + result.seatFee).toBe(100_000);
  });

  it("has nothing to refund on an unpaid booking", async () => {
    expect(await refund(booking("P7TW2C"))).toBeNull();
  });
});

describe("withChanges", () => {
  it("cancels a booking even when nothing is refunded", () => {
    const changes: BookingChanges = { ...noChanges(lagos), refund: 0 };
    expect(withChanges(lagos, changes).status).toBe("cancelled");
    expect(withChanges(lagos, noChanges(lagos)).status).toBe("on-time");
    expect(withChanges(lagos, undefined)).toBe(lagos);
  });
});

describe("validateNameRequest", () => {
  const check = (change: object) =>
    validateNameRequest(lagos, {
      passengerId: "p1",
      name: "Chinedu Holly Obi",
      document: { name: "Passport.PDF", size: 1000 },
      ...change,
    });

  it("accepts a new name with a document", () => {
    expect(check({})).toEqual({});
  });

  it("explains what is missing or wrong", () => {
    expect(
      Object.keys(check({ passengerId: "", name: " ", document: null })),
    ).toEqual(["passenger", "name", "document"]);
    expect(check({ name: "Chinedu  Holy Obi " }).name).toMatch("already");
    expect(check({ document: { name: "a.exe", size: 1 } }).document).toMatch(
      "PDF",
    );
    expect(check({ document: { name: "a.png", size: 6e6 } }).document).toMatch(
      "5 MB",
    );
  });
});
