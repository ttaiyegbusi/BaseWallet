import { describe, expect, it } from "vitest";
import { sampleDateOffers, sampleOffers } from "./data/sample-offers";
import { type Filters, matches, NO_FILTERS, sortOffers } from "./filters";
import { farePrice, firstLeg, journeyMinutes, lastLeg } from "./journey";
import { readSmartFilters } from "./smart-filters";
import { formatDate, formatDuration, formatTime } from "./time";
import type { AirlineId, AirportCode, FlightSearch } from "./types";

const lagosLondon: FlightSearch = {
  flights: [
    { from: "LOS", to: "LHR", date: "2026-11-13" },
    { from: "LHR", to: "LOS", date: "2026-11-15" },
  ],
  cabin: "economy",
  group: { adult: 3, child: 2, infant: 1 },
  checkedBags: 0,
};
const offers = sampleOffers(lagosLondon);
const airFrance = offers[0];
const airlines = (filters: Partial<Filters>): AirlineId[] =>
  offers
    .filter((offer) => matches(offer, { ...NO_FILTERS, ...filters }))
    .map((offer) => offer.airline);

describe("sample flights", () => {
  it("lands at the time in the design", () => {
    const landing = lastLeg(airFrance.journeys[0]).arrives;
    expect(formatTime(firstLeg(airFrance.journeys[0]).departs)).toBe("11:00pm");
    expect(formatTime(landing)).toBe("9:20am");
    expect(formatDate(landing)).toBe("Sat 14 Nov");
    expect(formatDuration(journeyMinutes(airFrance.journeys[0]))).toBe(
      "11h 20m",
    );
  });

  it("flies from Lagos to London and back, with joined-up planes", () => {
    for (const { journeys } of offers) {
      const [outbound, inbound] = journeys;
      expect(firstLeg(outbound).from).toBe("LOS");
      expect(lastLeg(outbound).to).toBe("LHR");
      expect(firstLeg(inbound).from).toBe("LHR");
      expect(lastLeg(inbound).to).toBe("LOS");
      expect(firstLeg(inbound).departs > lastLeg(outbound).arrives).toBe(true);
    }
  });

  it("takes the same time in both directions", () => {
    for (const { journeys } of offers) {
      const [outbound, inbound] = journeys;
      expect(journeyMinutes(inbound)).toBe(journeyMinutes(outbound));
    }
  });

  it("gives every offer its own reference", () => {
    const all = sampleDateOffers(lagosLondon).flatMap((date) => date.offers);
    expect(new Set(all.map((offer) => offer.reference)).size).toBe(all.length);
  });
});

describe("flights for any search", () => {
  const oneWay = (from: AirportCode, to: AirportCode, date = "2027-07-02") =>
    sampleOffers({ ...lagosLondon, flights: [{ from, to, date }] });

  it("goes where and when the search says", () => {
    const found = oneWay("LOS", "DXB");
    expect(found.length).toBeGreaterThan(5);
    for (const { journeys } of found) {
      expect(journeys).toHaveLength(1);
      expect(firstLeg(journeys[0]).from).toBe("LOS");
      expect(lastLeg(journeys[0]).to).toBe("DXB");
      expect(firstLeg(journeys[0]).departs).toMatch(/^2027-07-02/);
    }
  });

  it("does not send a short flight through a far away airport", () => {
    for (const { journeys } of oneWay("LOS", "ABV")) {
      expect(journeys[0].legs).toHaveLength(1);
    }
  });

  it("allows for summer time", () => {
    const landing = (date: string) => {
      const direct = oneWay("LOS", "LHR", date).find(
        ({ airline }) => airline === "virgin-atlantic",
      )!;
      return formatTime(lastLeg(direct.journeys[0]).arrives);
    };
    expect(landing("2027-01-08")).toBe("4:35pm");
    expect(landing("2027-07-02")).toBe("5:35pm");
  });

  it("never leaves before the flight in front has landed", () => {
    const sameDay = sampleOffers({
      ...lagosLondon,
      flights: lagosLondon.flights.map((flight) => ({
        ...flight,
        date: "2026-11-13",
      })),
    });
    for (const { journeys } of sameDay) {
      expect(firstLeg(journeys[1]).departs > lastLeg(journeys[0]).arrives).toBe(
        true,
      );
    }
  });

  it("charges more for a better cabin, and less for one way", () => {
    const fare = (search: FlightSearch) => farePrice(sampleOffers(search)[1]);
    const economy = fare(lagosLondon);
    expect(fare({ ...lagosLondon, cabin: "business" })).toBeGreaterThan(
      economy,
    );
    expect(
      fare({ ...lagosLondon, flights: lagosLondon.flights.slice(0, 1) }),
    ).toBeLessThan(economy);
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
    expect(readSmartFilters(sentence, "London")).toEqual(expected);
  });

  it("does not take a time or a duration for a price", () => {
    expect(readSmartFilters("under 8 hours", "London")).toBeNull();
  });

  it("says so when it understands nothing", () => {
    expect(readSmartFilters("somewhere warm", "London")).toBeNull();
  });
});
