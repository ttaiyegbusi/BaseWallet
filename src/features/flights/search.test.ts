import { describe, expect, it } from "vitest";
import { bookable, faresByDay, pickCheapestDays } from "./data/cheapest-days";
import { sampleOffers } from "./data/sample-offers";
import { lowestFare } from "./filters";
import {
  readFlexibleSearch,
  readReference,
  readSearch,
  tripType,
  writeReference,
  writeSearch,
} from "./search";
import type { FlightSearch } from "./types";

const search: FlightSearch = {
  flights: [
    { from: "LOS", to: "LHR", date: "2027-01-12" },
    { from: "LHR", to: "LOS", date: "2027-01-19" },
  ],
  cabin: "economy",
  group: { adult: 2, child: 1, infant: 0 },
  checkedBags: 1,
};
const TEXT = "los-lhr-2027-01-12_lhr-los-2027-01-19_economy_2-1-0_1";

describe("a search in a web address", () => {
  it("is written and read back the same", () => {
    expect(writeSearch(search)).toBe(TEXT);
    expect(readSearch(TEXT)).toEqual(search);
    expect(readReference(writeReference("air-france", search))).toEqual({
      airline: "air-france",
      search,
    });
  });

  it.each([
    ["nothing", ""],
    ["an unknown airport", TEXT.replaceAll("lhr", "xxx")],
    ["a word every object has", TEXT.replaceAll("lhr", "constructor")],
    ["the same airport twice", TEXT.replaceAll("lhr", "los")],
    ["a day that does not exist", TEXT.replace("01-12", "02-31")],
    ["a return before the departure", TEXT.replace("01-19", "01-11")],
    ["an unknown cabin", TEXT.replace("economy", "first")],
    ["nobody flying", TEXT.replace("2-1-0", "0-0-0")],
    ["more infants than adults", TEXT.replace("2-1-0", "1-0-2")],
    ["more than nine travellers", TEXT.replace("2-1-0", "9-1-0")],
    ["too many bags", TEXT.replace(/1$/, "9")],
    ["no flights", "economy_1-0-0_0"],
  ])("is refused with %s", (_, text) => {
    expect(readSearch(text)).toBeNull();
  });
});

describe("the type of trip", () => {
  const [out, back] = search.flights;
  it("comes from the flights", () => {
    expect(tripType({ ...search, flights: [out] })).toBe("one-way");
    expect(tripType(search)).toBe("return");
    expect(
      tripType({ ...search, flights: [out, { ...back, to: "ACC" }] }),
    ).toBe("multi-city");
  });
});

describe("a search with whole months", () => {
  const now = "2026-12-28T12:00";
  const flexible = readFlexibleSearch(
    "los-lhr-2027-01_lhr-los-2027-01_economy_1-0-0_0",
  )!;

  it("is only read where months are allowed", () => {
    expect(flexible.flights[0].date).toBe("2027-01");
    expect(readSearch(writeSearch(flexible))).toBeNull();
    expect(
      readFlexibleSearch("los-lhr-2027-02_lhr-los-2027-01_economy_1-0-0_0"),
    ).toBeNull();
  });

  it("gets the cheapest day, and a week away", () => {
    const picked = pickCheapestDays(flexible, now)!;
    expect(picked.flights.map(({ date }) => date)).toEqual([
      "2027-01-01",
      "2027-01-08",
    ]);
    const january = Object.entries(faresByDay(picked, 0, now)).filter(([day]) =>
      day.startsWith("2027-01"),
    );
    expect(lowestFare(sampleOffers(picked))).toBe(
      Math.min(...january.map(([, fare]) => fare)),
    );
  });

  it("leaves before a return day that is already chosen", () => {
    const search = readFlexibleSearch(
      "los-lhr-2027-01_lhr-los-2027-01-05_economy_1-0-0_0",
    )!;
    expect(pickCheapestDays(search, now)?.flights[0].date).toBe("2027-01-01");
  });

  it("is refused when the month is over", () => {
    expect(pickCheapestDays(flexible, "2027-02-01T12:00")).toBeNull();
  });
});

describe("the fare on each day", () => {
  it("is the lowest one on the results page", () => {
    const now = "2027-01-01T12:00";
    const fares = faresByDay(search, 0, now);
    expect(fares["2027-01-12"]).toBe(
      lowestFare(bookable(sampleOffers(search), now)),
    );
    expect(fares["2026-12-31"]).toBeUndefined();
  });
});
