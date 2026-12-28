import { describe, expect, it } from "vitest";
import { firstLeg, journeyMinutes, lastLeg } from "@/features/flights/journey";
import { findSeat } from "@/features/seats/rules";
import { formatDuration, formatTime } from "@/features/flights/time";
import {
  bookingJourneys,
  bookingsInTab,
  bookingTitle,
  countWithoutSeat,
  matchesFilters,
  matchesSearch,
  newSeatFee,
  NO_BOOKING_FILTERS,
} from "./bookings";
import { getBookingSeats } from "./data/get-booking-seats";
import { getBooking } from "./data/get-bookings";
import { sampleBookings } from "./data/sample-bookings";

const upcoming = bookingsInTab(sampleBookings, "upcoming");
const find = (search: string) =>
  sampleBookings
    .filter((booking) => matchesSearch(booking, search))
    .map((booking) => booking.reference);

describe("bookingsInTab", () => {
  it("puts every booking in one tab", () => {
    expect(upcoming).toHaveLength(4);
    expect(bookingsInTab(sampleBookings, "past")).toHaveLength(4);
    expect(bookingsInTab(sampleBookings, "cancelled")).toHaveLength(2);
  });

  it("starts upcoming with the next flight and past with the latest", () => {
    const dates = (tab: "upcoming" | "past") =>
      bookingsInTab([...sampleBookings].reverse(), tab).map(({ journey }) =>
        firstLeg(journey).departs.slice(0, 10),
      );
    expect(dates("upcoming")).toEqual([
      "2026-12-29",
      "2026-12-30",
      "2026-12-31",
      "2027-01-01",
    ]);
    expect(dates("past")[0]).toBe("2026-12-12");
  });
});

describe("sample bookings", () => {
  it("adds up the flight in the design in local time", () => {
    const { journey, boards } = upcoming[0];
    expect(bookingTitle(upcoming[0])).toBe("Lagos to London");
    expect(formatDuration(journeyMinutes(journey))).toBe("10h 50m");
    expect(formatTime(lastLeg(journey).arrives)).toBe("7:35pm");
    expect(formatTime(boards)).toBe("9:00am");
  });

  it("flies back the way it came, after landing", () => {
    for (const { journey, returnJourney } of sampleBookings) {
      if (!returnJourney) continue;
      expect(firstLeg(returnJourney).from).toBe(lastLeg(journey).to);
      expect(lastLeg(returnJourney).to).toBe(firstLeg(journey).from);
      expect(firstLeg(returnJourney).departs > lastLeg(journey).arrives).toBe(
        true,
      );
    }
  });

  it("only holds seats that exist and aren't sold to someone else", async () => {
    for (const booking of sampleBookings) {
      const { flights } = await getBookingSeats(booking);
      expect(booking.seats).toHaveLength(bookingJourneys(booking).length);
      booking.seats.forEach((seats, index) => {
        expect(seats).toHaveLength(booking.passengers.length);
        for (const seat of seats.filter((id) => id !== null)) {
          expect(findSeat(flights[index], seat)?.available).toBe(true);
        }
      });
    }
  });
});

describe("matchesSearch", () => {
  it("finds cities, airport codes, flight numbers and airlines", () => {
    expect(find("paris")).toEqual(["P7TW2C", "H4XN6D"]);
    expect(find("MAD")).toEqual(["H4XN6D"]);
    expect(find("kl587")).toEqual(["M9FG4Y"]);
    expect(find("  virgin paris ")).toEqual(["P7TW2C", "H4XN6D"]);
    expect(find("tokyo")).toEqual([]);
  });

  it("finds everything when nothing is typed", () => {
    expect(find(" ")).toHaveLength(sampleBookings.length);
  });
});

describe("matchesFilters", () => {
  it("needs both a chosen status and a chosen airline", () => {
    const count = (filters: Partial<typeof NO_BOOKING_FILTERS>) =>
      sampleBookings.filter((booking) =>
        matchesFilters(booking, { ...NO_BOOKING_FILTERS, ...filters }),
      ).length;
    expect(count({})).toBe(10);
    expect(count({ statuses: ["awaiting-payment"] })).toBe(2);
    expect(count({ statuses: ["completed"], airlines: ["klm"] })).toBe(2);
    expect(count({ statuses: ["on-time"], airlines: ["klm"] })).toBe(0);
  });
});

describe("getBooking", () => {
  it("finds a booking however its reference is typed", async () => {
    expect((await getBooking("k3rm9a"))?.reference).toBe("K3RM9A");
    expect(await getBooking("nothing")).toBeNull();
  });
});

describe("seats on a booking", () => {
  it("counts people who miss a seat on any flight, once each", () => {
    expect(countWithoutSeat(upcoming[0].seats)).toBe(2);
    expect(countWithoutSeat([["12A"], [null]])).toBe(1);
    expect(countWithoutSeat([["12A"], ["12A"]])).toBe(0);
  });

  it("only uses seats that are on the map and free", async () => {
    for (const booking of sampleBookings) {
      const { flights } = await getBookingSeats(booking);
      booking.seats.forEach((flightSeats, index) => {
        for (const seatId of flightSeats) {
          if (!seatId) continue;
          expect(findSeat(flights[index], seatId)?.available, seatId).toBe(
            true,
          );
        }
      });
    }
  });

  it("only charges for what new seats add", async () => {
    const seatBooking = await getBookingSeats(upcoming[0]);
    const { seats } = upcoming[0];
    const fee = (chosen: typeof seats) =>
      newSeatFee(seatBooking, seats, chosen);
    expect(fee(seats)).toBe(0);
    expect(fee([["12B", "12E", null], seats[1]])).toBe(0);
    expect(fee([["12B", "4A", "11A"], seats[1]])).toBe(30_000);
    expect(newSeatFee(seatBooking, [["4A"], []], [["12E"], []])).toBe(0);
  });
});
