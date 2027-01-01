import { describe, expect, it } from "vitest";
import { sampleBookings } from "@/features/bookings/data/sample-bookings";
import { AIRPORTS } from "@/features/flights/places";
import type { AirportCode } from "@/features/flights/types";
import {
  directFlights,
  readFlightId,
  trackedFlight,
} from "./data/sample-flights";
import { announced, headline, progressAt, punctuality } from "./progress";
import {
  darknessAt,
  globeShape,
  OPENING_SECONDS,
  openingAt,
  placeOnRoute,
  planOpening,
  routeLine,
  sunPosition,
} from "./route";
import type { TrackedFlight } from "./types";

function find(
  number: string,
  from: AirportCode,
  to: AirportCode,
  date = "2027-01-20",
): TrackedFlight {
  const leg = directFlights(sampleBookings, from, to).find(
    ({ flightNumber }) => flightNumber === number,
  );
  if (!leg) throw new Error(`${number} isn't in the timetable`);
  return trackedFlight(leg, date, sampleBookings);
}

/** Leaves Lagos at 10:55 and lands 6h 40m later. Both are on GMT+1 and GMT. */
const flight: TrackedFlight = {
  ...find("VS412", "LOS", "LHR"),
  delayMinutes: 0,
  isCancelled: false,
};
const at = (time: string) => Date.parse(`2027-01-20T${time}:00Z`);

describe("where a flight is", () => {
  it("goes through every part of the day", () => {
    const story = ["05:00", "09:30", "10:00", "13:00", "16:30", "17:00"].map(
      (time) => {
        const progress = progressAt(flight, at(time));
        return [progress.phase, headline(flight, progress)];
      },
    );
    expect(story).toEqual([
      ["scheduled", "Leaves in 4h 55m"],
      ["boarding", "Boarding now"],
      ["leaving", "About to take off"],
      ["flying", "Lands in 3h 27m"],
      ["landed", "Just landed"],
      ["arrived", "Arrived at 4:35pm"],
    ]);
  });

  it("counts the days to a flight further ahead", () => {
    const on = (moment: string) =>
      headline(flight, progressAt(flight, Date.parse(moment)));
    expect(on("2027-01-19T08:00:00Z")).toBe("Leaves tomorrow");
    expect(on("2027-01-18T22:30:00Z")).toBe("Leaves in 2 days");
  });

  it("moves forward all the way, at a speed that covers the distance", () => {
    let flown = 0;
    let km = 0;
    for (let now = at("10:10"); now < at("16:27"); now += 60_000) {
      const progress = progressAt(flight, now);
      expect(progress.flown).toBeGreaterThanOrEqual(flown);
      flown = progress.flown;
      km += progress.speedKmh / 60;
    }
    expect(flown).toBeCloseTo(1, 2);
    expect(Math.abs(km / flight.km - 1)).toBeLessThan(0.05);
  });

  it("moves everything back with a delay", () => {
    const late = { ...flight, delayMinutes: 50 };
    expect(progressAt(late, at("10:00")).phase).toBe("boarding");
    expect(punctuality(late)).toEqual({ name: "50 min late", tone: "warn" });
    expect(headline(late, progressAt(late, at("20:00")))).toBe(
      "Arrived at 5:25pm",
    );
  });

  it("only gives gates and the belt once they are known", () => {
    const known = (time: string) =>
      Object.values(announced(flight, progressAt(flight, at(time)))).map(
        Boolean,
      );
    expect(known("05:00")).toEqual([false, false, false]);
    expect(known("08:00")).toEqual([true, false, false]);
    expect(known("13:00")).toEqual([true, true, false]);
    expect(known("17:00")).toEqual([true, true, true]);
  });
});

describe("sample flights to track", () => {
  it("has a direct flight between any two airports", () => {
    const codes = Object.keys(AIRPORTS) as AirportCode[];
    for (const from of codes) {
      for (const to of codes) {
        if (from === to) continue;
        expect(directFlights(sampleBookings, from, to)).not.toHaveLength(0);
      }
    }
  });

  it("agrees with the user's bookings", () => {
    const onTime = find("VS415", "LHR", "CMN", "2027-01-08");
    expect(onTime.bookingReference).toBe("K3RM9A");
    expect(punctuality(onTime).name).toBe("On time");
    expect(punctuality(find("VS520", "MAD", "CDG", "2027-01-04")).name).toBe(
      "35 min late",
    );
  });

  it("reads the address of a flight", () => {
    expect(readFlightId(flight.id)).toEqual({
      number: "VS412",
      from: "LOS",
      to: "LHR",
      date: "2027-01-20",
    });
    for (const id of [
      "VS412",
      "VS412-LOS-LOS-2027-01-20",
      "VS412-LOS-XXX-2027-01-20",
      "VS412-LOS-LHR-2027-02-31",
    ]) {
      expect(readFlightId(id)).toBeNull();
    }
  });
});

const lineOf = (from: AirportCode, to: AirportCode) =>
  routeLine(AIRPORTS[from].position, AIRPORTS[to].position);
const desktop = {
  width: 1440,
  height: 832,
  left: 510,
  right: 120,
  top: 100,
  bottom: 100,
};
const phone = {
  width: 390,
  height: 776,
  left: 64,
  right: 64,
  top: 72,
  bottom: 429,
};

describe("the route on the map", () => {
  it("bends, and starts and ends at the airports", () => {
    for (const [from, to] of [
      ["JFK", "LHR"],
      ["LOS", "AMS"],
      ["AMS", "LOS"],
      ["ABV", "LOS"],
    ] as const) {
      const line = lineOf(from, to);
      const [lat, lon] = AIRPORTS[to].position;
      expect(line.at(-1)![0]).toBeCloseTo(lon);
      expect(line.at(-1)![1]).toBeCloseTo(lat);
      const straight = (line[0][0] + lon) / 2;
      const middle = placeOnRoute(line, 0.5).at;
      const off = Math.hypot(
        middle[0] - straight,
        middle[1] - (line[0][1] + lat) / 2,
      );
      expect(off).toBeGreaterThan(0.3);
    }
  });
});

describe("the opening", () => {
  it("goes from a whole globe to the route", () => {
    const plan = planOpening(lineOf("LOS", "LHR"), desktop);
    const first = openingAt(0, plan);
    const last = openingAt(OPENING_SECONDS, plan);
    expect(globeShape(first, desktop.height).radius * 2).toBeLessThan(
      desktop.height,
    );
    expect(first).toMatchObject({ flown: 0, expanded: 0 });
    expect(last).toMatchObject({ flown: 1, expanded: 1 });
    expect(last.center[0]).toBeCloseTo(plan.route.center[0]);
    expect(last.zoom).toBeCloseTo(plan.route.zoom);
    expect(plan.flattens![1]).toBeLessThan(plan.route.zoom);
  });

  it("stays a globe when the route is too long for a small screen", () => {
    expect(planOpening(lineOf("YYZ", "JNB"), phone).flattens).toBeNull();
    expect(planOpening(lineOf("LOS", "ABV"), phone).flattens).not.toBeNull();
  });
});

describe("the night", () => {
  it("is where the sun is down", () => {
    const sun = sunPosition(Date.parse("2027-01-01T12:00:00Z"));
    expect(sun[0]).toBeCloseTo(-23, 0);
    expect(Math.abs(sun[1])).toBeLessThan(2);
    expect(darknessAt(AIRPORTS.LOS.position, sun)).toBe(0);
    expect(darknessAt([21, -157], sun)).toBe(1);
  });
});
