import { describe, expect, it } from "vitest";
import {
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
