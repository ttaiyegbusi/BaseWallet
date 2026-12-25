import { describe, expect, it } from "vitest";
import { sampleDateOffers } from "./data/sample-offers";
import { type Filters, matches, NO_FILTERS, sortOffers } from "./filters";
import { farePrice, firstLeg, journeyMinutes, lastLeg } from "./journey";
import { readSmartFilters } from "./smart-filters";
import { formatDate, formatDuration, formatTime } from "./time";
import type { AirlineId } from "./types";

const { offers } = sampleDateOffers[2];
const airFrance = offers[0];
const airlines = (filters: Partial<Filters>): AirlineId[] =>
  offers
    .filter((offer) => matches(offer, { ...NO_FILTERS, ...filters }))
    .map((offer) => offer.airline);

describe("sample flights", () => {
  it("lands at the time in the design", () => {
    const landing = lastLeg(airFrance.outbound).arrives;
    expect(formatTime(firstLeg(airFrance.outbound).departs)).toBe("11:00pm");
    expect(formatTime(landing)).toBe("9:20am");
    expect(formatDate(landing)).toBe("Sat 14 Nov");
    expect(formatDuration(journeyMinutes(airFrance.outbound))).toBe("11h 20m");
  });

  it("flies from Lagos to London and back, with joined-up planes", () => {
    for (const { outbound, inbound } of offers) {
      expect(firstLeg(outbound).from).toBe("LOS");
      expect(lastLeg(outbound).to).toBe("LHR");
      expect(firstLeg(inbound).from).toBe("LHR");
      expect(lastLeg(inbound).to).toBe("LOS");
      expect(firstLeg(inbound).departs > lastLeg(outbound).arrives).toBe(true);
    }
  });

  it("takes the same time in both directions", () => {
    for (const { outbound, inbound } of offers) {
      expect(journeyMinutes(inbound)).toBe(journeyMinutes(outbound));
    }
  });

  it("gives every offer its own reference", () => {
    const all = sampleDateOffers.flatMap((date) => date.offers);
    expect(new Set(all.map((offer) => offer.reference)).size).toBe(all.length);
  });
});

describe("sorting", () => {
  it.each([
    ["cheapest", "air-france", 1_180_000],
    ["best", "southwest", 1_240_000],
    ["fastest", "virgin-atlantic", 1_420_000],
  ] as const)("puts the %s flight first", (sort, airline, price) => {
    const [first] = sortOffers(offers, sort);
    expect(first.airline).toBe(airline);
    expect(farePrice(first)).toBe(price);
  });
});

describe("filters", () => {
  it("shows every flight when nothing is chosen", () => {
    expect(airlines({})).toHaveLength(offers.length);
  });

  it("widens with more choices in one group and narrows across groups", () => {
    expect(airlines({ stops: ["0"] })).toEqual([
      "southwest",
      "virgin-atlantic",
    ]);
    expect(airlines({ stops: ["0", "1"] })).toHaveLength(offers.length);
    expect(airlines({ stops: ["0"], maxPrice: 1_300_000 })).toEqual([
      "southwest",
    ]);
  });

  it("filters by layover length without hiding direct flights", () => {
    expect(airlines({ layover: [0, 90] })).toEqual([
      "southwest",
      "klm",
      "lufthansa",
      "virgin-atlantic",
      "ethiopian",
    ]);
  });

  it("filters by connection airport and by bags", () => {
    expect(airlines({ airports: ["AMS"] })).toEqual(["klm"]);
    expect(airlines({ checkedBag: true })).not.toContain("klm");
  });
});

describe("smart filters", () => {
  it.each<[string, Partial<Filters>]>([
    [
      "Nonstop flights under ₦1.5 million",
      { stops: ["0"], maxPrice: 1_500_000 },
    ],
    ["Leave Lagos after 6 pm", { outboundTime: [1080, 1440] }],
    ["leave london before 12:30 pm", { returnTime: [0, 750] }],
    [
      "1 stop with KLM, below 1,300,000",
      {
        stops: ["1"],
        airlines: ["klm"],
        maxPrice: 1_300_000,
      },
    ],
    ["under 900k", { maxPrice: 900_000 }],
  ])("reads %j", (sentence, expected) => {
    expect(readSmartFilters(sentence)).toEqual(expected);
  });

  it("does not take a time or a duration for a price", () => {
    expect(readSmartFilters("under 8 hours")).toBeNull();
  });

  it("says so when it understands nothing", () => {
    expect(readSmartFilters("somewhere warm")).toBeNull();
  });
});
