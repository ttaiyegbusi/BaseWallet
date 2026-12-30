import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { sampleOffers } from "@/features/flights/data/sample-offers";
import type { Offer } from "@/features/flights/types";
import {
  asksForFlight,
  canPlan,
  chatReducer,
  knownTopics,
  startChat,
} from "./chat";
import { getFlightDays } from "./data/get-trip-flights";
import { GUIDES } from "./data/sample-guides";
import {
  describeEffects,
  findFlight,
  type FlightDay,
  flightsTotal,
  hasLongWait,
  sortSuggestions,
} from "./flight-choices";
import { datesThere, landsAtNight, nightsThere, planDays } from "./plan";
import { readMessage } from "./read-message";
import type { Topic, TripBrief, TripChat } from "./types";

const TODAY = "2026-12-30";
const EMPTY: TripBrief = {
  to: null,
  from: null,
  group: null,
  when: null,
  days: null,
  back: null,
  likes: null,
};
const read = (
  text: string,
  asked: Topic | null = null,
  brief: Partial<TripBrief> = {},
) => readMessage(text, { ...EMPTY, ...brief }, asked, TODAY);

/** Sends messages one after the other, each with its answer. */
function talk(...texts: string[]): TripChat {
  const [first, ...rest] = texts;
  const answer = (chat: TripChat) =>
    chatReducer(chat, { type: "answer", today: TODAY });
  return rest.reduce(
    (chat, text) => answer(chatReducer(chat, { type: "send", text })),
    answer(startChat(first)),
  );
}
const lastMessage = (chat: TripChat) => chat.messages.at(-1)!;

describe("reading a message", () => {
  it("finds everything in one sentence", () => {
    const { changes, problems } = read(
      "4 days in Marrakech from Lagos in February for two of us, with good food",
    );
    expect(problems).toEqual([]);
    expect(changes).toEqual({
      to: "RAK",
      from: "LOS",
      days: 4,
      back: null,
      when: "2027-02",
      group: { adult: 2, child: 0, infant: 0 },
      likes: ["food"],
    });
  });

  it.each([
    ["Lagos to Dubai", { from: "LOS", to: "DXB" }],
    ["Dubai from Abuja", { from: "ABV", to: "DXB" }],
    ["Marrakesh, Morocco", { to: "RAK" }],
    ["Fly me to Ghana", { to: "ACC" }],
  ])("reads places in %s", (text, expected) => {
    expect(read(text).changes).toEqual(expected);
  });

  it("asks which city when a country has several", () => {
    expect(read("3 days trip to Morocco").choice).toEqual({
      topic: "to",
      country: "Morocco",
      codes: ["CMN", "RAK"],
    });
  });

  it("takes a lone city as the answer to where from", () => {
    expect(read("London", "from", { to: "RAK" }).changes).toEqual({
      from: "LHR",
    });
  });

  it.each([
    ["14 February", "2027-02-14", undefined],
    ["14 to 17 Feb", "2027-02-14", 4],
    ["March 3rd", "2027-03-03", undefined],
    ["Feb 14 - 16", "2027-02-14", 3],
    ["in 2 weeks", "2027-01-13", undefined],
    ["next month", "2027-01", undefined],
    ["I'm flexible", "2027-01", undefined],
    ["in May", "2027-05", undefined],
  ])("reads %s", (text, when, days) => {
    const { changes } = read(text);
    expect(changes.when).toBe(when);
    expect(changes.days).toBe(days);
  });

  it("keeps the day to fly back until the dates change", () => {
    expect(read("14 to 17 Feb").changes.back).toBe("2027-02-17");
    expect(read("Make it 4 days").changes.back).toBeNull();
    expect(read("1 to 20 Feb").changes).toMatchObject({ days: 5, back: null });
  });

  it("does not take everyday words for months", () => {
    expect(read("I may bring someone").changes).toEqual({});
  });

  it.each(["31 February", "20 December", "2026-01-01", "1 to 1 March"])(
    "says when it can't use %s",
    (text) => {
      expect(read(text).problems).toContainEqual({ type: "date" });
    },
  );

  it.each([
    ["just me", [1, 0, 0]],
    ["my wife and 2 kids", [2, 2, 0]],
    ["family of four", [2, 2, 0]],
    ["with 3 friends", [4, 0, 0]],
    ["2 adults, 1 child and a baby", [2, 1, 1]],
  ])("counts %s", (text, [adult, child, infant]) => {
    expect(read(text).changes.group).toEqual({ adult, child, infant });
  });

  it("keeps trips and groups to what can be booked", () => {
    const long = read("two weeks in Zanzibar");
    expect(long.changes.days).toBe(5);
    expect(long.problems).toEqual([{ type: "days", asked: 14 }]);
    expect(read("12 people").problems).toEqual([{ type: "group" }]);
    expect(read("Paris").problems).toEqual([
      { type: "no-guide", place: "Paris" },
    ]);
  });
});

describe("the chat", () => {
  it("asks for one thing at a time and plans when it has them all", () => {
    const start = talk("3 days trip to Morocco");
    expect(start.replies).toEqual(["Casablanca", "Marrakech"]);
    expect(canPlan(start.brief)).toBe(false);

    const texts = ["3 days trip to Morocco", "Marrakech", "Lagos"];
    const known = talk(...texts);
    expect(known.asked).toBe("who");
    expect(canPlan(known.brief)).toBe(true);
    expect(known.isPlanned).toBe(false);

    const done = talk(...texts, "Two of us", "February", "Food and markets");
    expect(knownTopics(done.brief)).toHaveLength(5);
    expect(done.isPlanned).toBe(true);
  });

  it("fills in what was skipped and says so", () => {
    const chat = chatReducer(talk("Dubai from Lagos"), {
      type: "makePlan",
      today: TODAY,
    });
    expect(chat.brief).toMatchObject({ days: 3, when: "2027-01", likes: [] });
    expect(lastMessage(chat).text).toContain("one traveller");
  });

  it("does not plan before it knows where to and where from", () => {
    const chat = talk("Dubai");
    expect(chatReducer(chat, { type: "makePlan", today: TODAY })).toBe(chat);
  });

  it("suggests places, and offers cities it can plan", () => {
    expect(talk("Inspire me where to go").asked).toBe("to");
    expect(talk("Create a new trip").asked).toBe("to");
    expect(lastMessage(talk("Plan a trip to Paris")).text).toContain("Paris");
  });

  it("changes a finished plan", () => {
    const plan = ["Marrakech from Lagos", "Plan it for me"];
    expect(talk(...plan, "Make it 4 days").brief.days).toBe(4);
    expect(talk(...plan, "Change the dates").asked).toBe("when");
    const withStay = talk(...plan, "Find me a stay");
    expect(withStay.stay).toBe(GUIDES.RAK.stays[0].name);
    expect(talk(...plan, "Find me a stay", "Dubai instead").stay).toBeNull();
  });
});

describe("other flights", () => {
  const search = {
    flights: [{ from: "LOS" as const, to: "RAK" as const, date: "2027-02-05" }],
    cabin: "economy" as const,
    group: { adult: 2, child: 0, infant: 0 },
    checkedBags: 0,
  };
  let days: FlightDay[];
  let current: Offer;
  beforeAll(async () => {
    vi.useFakeTimers({ now: new Date(`${TODAY}T09:00:00Z`), toFake: ["Date"] });
    days = await getFlightDays(search, 3);
    current = days[3].offers[0];
  });
  afterAll(() => {
    vi.useRealTimers();
  });

  const planned = () =>
    talk(
      "3 days in Marrakech from Lagos on 5 February for two of us",
      "A bit of everything",
    );
  const askFor = (chat: TripChat, text: string, isAboutFlight = false) => {
    const sent = chatReducer(chat, { type: "send", text, isAboutFlight });
    return {
      needsFlights: asksForFlight(sent, TODAY),
      chat: chatReducer(sent, {
        type: "answer",
        today: TODAY,
        flights: { current, days },
      }),
    };
  };

  it("keeps the length of the trip on every day", () => {
    expect(days.map(({ date }) => date)).toEqual([
      "2027-02-02",
      "2027-02-03",
      "2027-02-04",
      "2027-02-05",
      "2027-02-06",
      "2027-02-07",
      "2027-02-08",
    ]);
    for (const offer of days.flatMap(({ offers }) => offers)) {
      expect(datesThere(offer)).toHaveLength(3);
    }
  });

  it("suggests every other flight once, starting without a long wait", () => {
    const { offers } = days[3];
    const sorted = sortSuggestions(offers, current);
    expect(sorted).toHaveLength(offers.length - 1);
    expect(sorted).not.toContain(current);
    expect(sorted.slice(0, 2).some(hasLongWait)).toBe(false);
    const lowest = Math.min(...sorted.map(flightsTotal));
    expect(sorted.slice(0, 3).map(flightsTotal)).toContain(lowest);
  });

  it("says what a change does to the trip", () => {
    const [moved] = days[4].offers;
    expect(describeEffects(moved, current)[0]).toMatch(/^Your trip moves to /);
    expect(describeEffects(current, current)).toEqual([
      "You land at the same time",
    ]);
  });

  it("finds a cheaper flight, and never one that costs the same", () => {
    const found = findFlight(days, current, "cheaper");
    if (found) expect(flightsTotal(found)).toBeLessThan(flightsTotal(current));
    const cheapest = days
      .flatMap(({ offers }) => offers)
      .toSorted((a, b) => flightsTotal(a) - flightsTotal(b))[0];
    expect(findFlight(days, cheapest, "cheaper")).toBeNull();
  });

  it("offers a flight in the chat, and switches after a yes", () => {
    const { chat, needsFlights } = askFor(planned(), "find another flight");
    expect(needsFlights).toBe(true);
    expect(lastMessage(chat).question).toBe("Shall I switch to it?");
    expect(chat.flight).toBeNull();
    const found = chat.offered!.offer;
    const switched = askFor(chat, "Switch to this flight").chat;
    expect(switched.flight).toBe(found);
    expect(switched.isThinking).toBe(false);
    expect(askFor(chat, "Keep my flight").chat.flight).toBeNull();
  });

  it("only takes everyday words for a flight when one is open", () => {
    expect(askFor(planned(), "something earlier").needsFlights).toBe(false);
    expect(askFor(planned(), "something earlier", true).needsFlights).toBe(
      true,
    );
    expect(askFor(planned(), "Make it 4 days", true).chat.brief.days).toBe(4);
  });

  it("does not move the dates for the cheapest flight", () => {
    const chat = planned();
    expect(askFor(chat, "the cheapest flight").chat.brief).toEqual(chat.brief);
  });

  it("starts later changes from the chosen day, with new flights", () => {
    const [offer] = days[4].offers;
    const chat = chatReducer(planned(), {
      type: "switchFlight",
      offer,
      current,
    });
    expect(chat.brief.when).toBe("2027-02-06");
    const longer = askFor(chat, "Make it 4 days").chat;
    expect(longer.flight).toBeNull();
    expect(longer.brief.when).toBe("2027-02-06");
  });

  it("takes the flights out and puts them back", () => {
    const out = askFor(planned(), "remove the flight").chat;
    expect(out.hasNoFlight).toBe(true);
    expect(askFor(out, "Add the flights back").chat.hasNoFlight).toBe(false);
  });
});

describe("the plan", () => {
  const offers = sampleOffers({
    flights: [
      { from: "LOS", to: "RAK", date: "2027-02-05" },
      { from: "RAK", to: "LOS", date: "2027-02-08" },
    ],
    cabin: "economy",
    group: { adult: 2, child: 0, infant: 0 },
    checkedBags: 0,
  });

  it("only suggests things between the flights, and never twice", () => {
    expect(offers.length).toBeGreaterThan(0);
    for (const offer of offers) {
      const items = planDays(offer, GUIDES.RAK, [], {}).flatMap(
        (day) => day.items,
      );
      const names = items.map(({ activity }) => activity.name);
      expect(new Set(names).size).toBe(names.length);
    }
  });

  it("counts the night of an early landing", () => {
    const klm = offers.find(({ airline }) => airline === "klm")!;
    expect(landsAtNight(klm)).toBe(true);
    expect(nightsThere(klm)).toBe(3);
  });

  it("puts what the user enjoys first", () => {
    const [day] = planDays(offers[0], GUIDES.RAK, ["shopping"], {}).slice(1);
    const afternoon = day.items.find(({ slot }) => slot === "afternoon");
    expect(afternoon?.activity.like).toBe("shopping");
  });

  it("swaps an activity for one that isn't in the plan", () => {
    const before = planDays(offers[0], GUIDES.RAK, [], {});
    const item = before[1].items[0];
    const after = planDays(offers[0], GUIDES.RAK, [], {
      [item.key]: item.next!.name,
    });
    expect(after[1].items[0].activity).toBe(item.next);
  });

  it("has enough ideas for the longest trip in every city", () => {
    for (const guide of Object.values(GUIDES)) {
      for (const ideas of Object.values(guide.activities)) {
        expect(new Set(ideas.map(({ name }) => name)).size).toBe(5);
      }
    }
  });
});
