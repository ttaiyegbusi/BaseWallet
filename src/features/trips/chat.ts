import {
  addMonths,
  formatMonth,
  formatTime,
  isMonth,
} from "@/features/flights/time";
import { airlineName, lastLeg } from "@/features/flights/journey";
import type { AirportCode, Offer } from "@/features/flights/types";
import { GUIDES } from "./data/sample-guides";
import {
  cityOf,
  describeDays,
  describeGroup,
  describeLikes,
  describeWhen,
  joinWords,
  tripName,
} from "./describe";
import {
  describeEffects,
  describePriceChange,
  describeWaits,
  findFlight,
  type FlightDay,
  type FlightWish,
  leavingDay,
} from "./flight-choices";
import {
  MAX_DAYS,
  MIN_DAYS,
  type Problem,
  type Reading,
  readMessage,
} from "./read-message";
import type { GuideCode, Message, Topic, TripBrief, TripChat } from "./types";

/**
 * What the planner says and when. The real AI takes the place of
 * `answerMessage` and `readMessage`. The pages only use `TripChat`.
 */

const EMPTY_BRIEF: TripBrief = {
  to: null,
  from: null,
  group: null,
  when: null,
  days: null,
  back: null,
  likes: null,
};
const USUAL_DAYS = 3;

export type ChatAction =
  | { type: "send"; text: string; isAboutFlight?: boolean }
  /** `today` is the date where the user is. */
  | {
      type: "answer";
      today: string;
      /** Needed when `asksForFlight`. Left out if they didn't load. */
      flights?: { current: Offer; days: FlightDay[] };
    }
  | { type: "makePlan"; today: string }
  | { type: "swap"; key: string; activity: string }
  | { type: "chooseStay"; stay: string | null }
  | { type: "switchFlight"; offer: Offer; current: Offer }
  | { type: "removeFlight" }
  | { type: "addFlight" };

/** A new chat whose first message still needs an answer. */
export const startChat = (ask: string): TripChat => ({
  ask,
  messages: [{ from: "user", text: ask }],
  brief: EMPTY_BRIEF,
  asked: null,
  replies: [],
  isThinking: true,
  isPlanned: false,
  swaps: {},
  stay: null,
  flight: null,
  hasNoFlight: false,
  offered: null,
});

const TOPICS: Topic[] = ["to", "from", "who", "when", "likes"];

const isKnown = (brief: TripBrief, topic: Topic): boolean =>
  brief[topic === "who" ? "group" : topic] !== null;

export const knownTopics = (brief: TripBrief): Topic[] =>
  TOPICS.filter((topic) => isKnown(brief, topic));

/** Enough to look for flights. The rest can be filled in. */
export const canPlan = (brief: TripBrief): boolean =>
  brief.to !== null && brief.from !== null;

interface Question {
  question: string;
  replies: string[];
}

function askAbout(topic: Topic, brief: TripBrief, today: string): Question {
  switch (topic) {
    case "to":
      return {
        question: "Where would you like to go?",
        replies: ["Marrakech", "Dubai", "Zanzibar", "Inspire me"],
      };
    case "from":
      return {
        question: "Where will you be flying from?",
        replies: (["LOS", "ABV", "PHC"] as AirportCode[]).map(cityOf),
      };
    case "who":
      return {
        question: "Who's coming?",
        replies: ["Just me", "Two of us", "Family of four"],
      };
    case "when": {
      const month = today.slice(0, 7);
      return {
        question: brief.days
          ? "When would you like to go?"
          : "When would you like to go, and for how many days?",
        replies: [
          formatMonth(addMonths(month, 1)),
          formatMonth(addMonths(month, 2)),
          "I'm flexible",
        ],
      };
    }
    case "likes":
      return {
        question: "What would you enjoy most?",
        replies: [
          "Food and markets",
          "History and culture",
          "Nature and outdoors",
          "A bit of everything",
        ],
      };
  }
}

function describeProblem(problem: Problem): string {
  const cities = (Object.keys(GUIDES) as GuideCode[]).map(cityOf);
  switch (problem.type) {
    case "no-guide":
      return `I can't plan ${problem.place} yet. For now I know ${joinWords(cities)}.`;
    case "same-city":
      return `You can't fly from ${problem.place} to ${problem.place}, so one of them has to change.`;
    case "days":
      return problem.asked > MAX_DAYS
        ? `I can plan up to ${MAX_DAYS} days for now, so I'll use ${MAX_DAYS}.`
        : `The shortest trip I can plan is ${MIN_DAYS} days, so I'll use that.`;
    case "group":
      return "I can plan for up to 9 travellers, with an adult for each infant.";
    case "date":
      return "I can't find flights for that date. Airlines sell them from today to about 11 months ahead.";
  }
}

/** Repeats what was understood, so mistakes are easy to spot. */
function confirm(changes: Partial<TripBrief>): string[] {
  const { to, from, group, when, days, back, likes } = changes;
  return [
    ...(to ? [`${cityOf(to)} it is. ${GUIDES[to].welcome}`] : []),
    ...(from ? [`Flying from ${cityOf(from)}.`] : []),
    ...(group ? [`${describeGroup(group)}, got it.`] : []),
    ...(when
      ? [
          isMonth(when)
            ? `I'll look for the cheapest day in ${formatMonth(when)}.`
            : `Leaving ${describeWhen(when)}${back ? ` and flying back ${describeWhen(back)}` : ""}.`,
        ]
      : []),
    ...(days && !back ? [`${describeDays(days)}, noted.`] : []),
    ...(likes ? [`${describeLikes(likes)}, good choice.`] : []),
  ];
}

const say = (
  chat: TripChat,
  message: Omit<Message, "from">,
  rest: Partial<TripChat> = {},
): TripChat => ({
  ...chat,
  asked: null,
  replies: [],
  offered: null,
  ...rest,
  isThinking: false,
  messages: [...chat.messages, { from: "planner", ...message }],
});

const ADD_FLIGHT = "Add the flights back";
const TAKE_FLIGHT = "Switch to this flight";
const KEEP_FLIGHT = "Keep my flight";

/** Quick ways to change a finished plan. */
const planReplies = ({ brief, stay, hasNoFlight }: TripChat): string[] => {
  const days = brief.days ?? USUAL_DAYS;
  return [
    `Make it ${describeDays(days < MAX_DAYS ? days + 1 : days - 1)}`,
    ...(stay ? [] : ["Find me a stay"]),
    hasNoFlight ? ADD_FLIGHT : "Change the dates",
  ];
};

function makePlan(chat: TripChat, today: string, before = ""): TripChat {
  const { brief } = chat;
  if (!canPlan(brief) || chat.isPlanned) return chat;
  const filled: TripBrief = {
    ...brief,
    group: brief.group ?? { adult: 1, child: 0, infant: 0 },
    when: brief.when ?? addMonths(today.slice(0, 7), 1),
    days: brief.days ?? USUAL_DAYS,
    likes: brief.likes ?? [],
  };
  const guesses = [
    ...(brief.group ? [] : ["one traveller"]),
    ...(brief.when ? [] : [`the cheapest day in ${formatMonth(filled.when!)}`]),
    ...(brief.days ? [] : [`${USUAL_DAYS} days`]),
    ...(brief.likes ? [] : ["a bit of everything"]),
  ];
  const text = [
    before,
    // The flights decide the number of days when the day back is known.
    `Your plan for ${filled.back ? cityOf(filled.to!) : tripName(filled)} is on its way.`,
    guesses.length > 0 && `You didn't say, so I chose ${joinWords(guesses)}.`,
    "Tell me if you want to change anything.",
  ]
    .filter(Boolean)
    .join(" ");
  const planned = { ...chat, brief: filled };
  return say(
    planned,
    { text },
    {
      isPlanned: true,
      replies: planReplies(planned),
    },
  );
}

/** Changes the brief, and forgets choices that no longer fit it. */
function applyChanges(chat: TripChat, changes: Partial<TripBrief>): TripChat {
  const brief = { ...chat.brief, ...changes };
  const isNewCity = brief.to !== chat.brief.to;
  const isNewPlan = isNewCity || changes.days || changes.likes;
  const isNewFlight = Object.keys(changes).some((key) => key !== "likes");
  return {
    ...chat,
    brief,
    stay: isNewCity ? null : chat.stay,
    swaps: isNewPlan ? {} : chat.swaps,
    // The chosen flights only fit the trip they were chosen for.
    flight: isNewFlight ? null : chat.flight,
  };
}

function answerChoice(
  chat: TripChat,
  { topic, country, codes }: NonNullable<Reading["choice"]>,
  before: string,
): TripChat {
  const cities = codes.map(cityOf);
  return say(
    chat,
    {
      text: before || `${country} is a good choice.`,
      question:
        topic === "to"
          ? `Which city in ${country}: ${cities.join(" or ")}?`
          : `Which city in ${country} will you fly from?`,
    },
    { asked: topic, replies: cities },
  );
}

/** Says something, unless a message is still waiting for its answer. */
const mention = (chat: TripChat, text: string): TripChat =>
  chat.isThinking ? chat : say(chat, { text }, { replies: planReplies(chat) });

function switchFlight(
  chat: TripChat,
  offer: Offer,
  current: Offer,
  isAnswer = false,
): TripChat {
  const [out, back] = offer.search.flights;
  const { brief } = chat;
  const next: TripChat = {
    ...chat,
    flight: offer,
    hasNoFlight: false,
    offered: null,
    // Later changes start from the day the user chose.
    brief: { ...brief, when: out.date, back: brief.back && back.date },
  };
  const price = describePriceChange(offer, current);
  const text = [
    `Done. You now fly with ${airlineName(offer)} on ${leavingDay(offer)}.`,
    ...describeEffects(offer, current).map((effect) => `${effect}.`),
    price === "Same price" ? "The price stays the same." : `You pay ${price}.`,
  ].join(" ");
  return mention(isAnswer ? { ...next, isThinking: false } : next, text);
}

function removeFlight(chat: TripChat, isAnswer = false): TripChat {
  const next = { ...chat, hasNoFlight: true, offered: null };
  return mention(
    isAnswer ? { ...next, isThinking: false } : next,
    "I took the flights out of your trip. Your days stay as they are.",
  );
}

function addFlight(chat: TripChat, isAnswer = false): TripChat {
  const next = { ...chat, hasNoFlight: false };
  return mention(
    isAnswer ? { ...next, isThinking: false } : next,
    "Your flights are back in the trip.",
  );
}

const WISH_NAMES: Record<FlightWish, string> = {
  earlier: "a flight that lands earlier",
  later: "a flight that leaves later",
  cheaper: "a cheaper flight",
  faster: "a faster flight",
  direct: "a direct flight",
  other: "another flight",
};

function answerFlightWish(
  chat: TripChat,
  wish: FlightWish,
  flights: { current: Offer; days: FlightDay[] } | undefined,
): TripChat {
  const replies = planReplies(chat);
  if (!flights) {
    return say(
      chat,
      { text: "I couldn't load the other flights. Please try again." },
      { replies },
    );
  }
  const { current, days } = flights;
  const offer = findFlight(days, current, wish);
  if (!offer) {
    return say(
      chat,
      {
        text: `I looked for ${WISH_NAMES[wish]}, but found none for ${leavingDay(current)}. You can open the flight to see other days.`,
      },
      { replies },
    );
  }
  const price = describePriceChange(offer, current);
  return say(
    chat,
    {
      text: [
        `I found ${WISH_NAMES[wish]}: ${airlineName(offer)} on ${leavingDay(offer)}, landing at ${formatTime(lastLeg(offer.journeys[0]).arrives)}.`,
        ...[...describeEffects(offer, current), ...describeWaits(offer)].map(
          (effect) => `${effect}.`,
        ),
        price === "Same price" ? "It costs the same." : `It costs ${price}.`,
      ].join(" "),
      question: "Shall I switch to it?",
    },
    { offered: { offer, current }, replies: [TAKE_FLIGHT, KEEP_FLIGHT] },
  );
}

const readLast = (chat: TripChat, today: string): Reading | null => {
  const last = chat.messages.at(-1);
  return last?.from === "user"
    ? readMessage(last.text, chat.brief, chat.asked, today, last.isAboutFlight)
    : null;
};

/** Whether anything in the brief would really be different. */
const isChange = (brief: TripBrief, changes: Partial<TripBrief>): boolean =>
  (Object.keys(changes) as (keyof TripBrief)[]).some(
    (key) => JSON.stringify(changes[key]) !== JSON.stringify(brief[key]),
  );

const wishIn = (chat: TripChat, reading: Reading): FlightWish | null =>
  chat.isPlanned && !isChange(chat.brief, reading.changes)
    ? reading.flightWish
    : null;

/** Whether the answer needs the other flights for the trip. */
export function asksForFlight(chat: TripChat, today: string): boolean {
  const reading = chat.isThinking && readLast(chat, today);
  return Boolean(reading && wishIn(chat, reading));
}

/** The short answers about flights, or null when it is something else. */
function answerAboutFlight(
  chat: TripChat,
  text: string,
  reading: Reading,
  flights: { current: Offer; days: FlightDay[] } | undefined,
): TripChat | null {
  if (!chat.isPlanned || isChange(chat.brief, reading.changes)) return null;
  if (chat.offered) {
    const { offer, current } = chat.offered;
    if (/^\W*(yes|yeah|yep|ok|okay|sure|please|do it|switch)\b/i.test(text)) {
      return switchFlight(chat, offer, current, true);
    }
    if (/^\W*(no|nope|keep|leave)\b/i.test(text)) {
      return say(
        chat,
        { text: "Okay, your flight stays as it is." },
        { replies: planReplies(chat) },
      );
    }
  }
  const isFlight = /\bflights?\b/i.test(text);
  if (isFlight && chat.hasNoFlight && /\b(add|back|bring)\b/i.test(text)) {
    return addFlight(chat, true);
  }
  if (isFlight && /\b(remove|delete|take out|without|no)\b/i.test(text)) {
    if (reading.flightWish !== "direct") return removeFlight(chat, true);
  }
  const wish = wishIn(chat, reading);
  return wish && answerFlightWish(chat, wish, flights);
}

/** Answers the last message. */
function answerMessage(
  chat: TripChat,
  today: string,
  flights?: { current: Offer; days: FlightDay[] },
): TripChat {
  const last = chat.messages.at(-1);
  const reading = readLast(chat, today);
  if (!last || !reading) return { ...chat, isThinking: false };
  const aboutFlight = answerAboutFlight(chat, last.text, reading, flights);
  if (aboutFlight) return aboutFlight;
  const { changes, problems, choice } = reading;
  const next = applyChanges(chat, changes);
  const { brief } = next;
  const heard = [...confirm(changes), ...problems.map(describeProblem)];

  if (choice) return answerChoice(next, choice, heard.join(" "));

  if (chat.isPlanned) {
    if (reading.wantsStay && Object.keys(changes).length === 0) {
      const [stay] = GUIDES[brief.to!].stays;
      return say(
        next,
        {
          text: `I added a stay: ${stay.name}. ${stay.note}. You can choose another one in the plan.`,
        },
        { stay: stay.name, replies: planReplies({ ...next, stay: stay.name }) },
      );
    }
    if (heard.length > 0) {
      const isChanged = Object.keys(changes).length > 0;
      return say(
        next,
        {
          text: [
            ...heard,
            ...(isChanged ? ["Your plan is updated."] : []),
          ].join(" "),
        },
        { replies: planReplies(next) },
      );
    }
    if (reading.wantsToChange) {
      const topic = reading.wantsToChange;
      const { question, replies } = askAbout(topic, brief, today);
      return say(
        next,
        { text: "Of course.", question },
        {
          asked: topic,
          replies,
        },
      );
    }
    return say(
      next,
      {
        text: "I can change the city, dates, number of days, travellers or what you enjoy, look for other flights, and find a stay.",
        question: "What would you like to change?",
      },
      { replies: planReplies(next) },
    );
  }

  if (!brief.to && (reading.wantsIdeas || reading.wantsPlan)) {
    const text = brief.likes?.includes("nature")
      ? "Marrakech is close to the Atlas Mountains, Nairobi to the Rift Valley and Dubai to the desert and Hatta."
      : "Marrakech has souks and mountains, Zanzibar has beaches and spices, and Dubai has a bit of both worlds.";
    return say(
      next,
      {
        text: [...heard, text].join(" "),
        question: "Which one sounds like you?",
      },
      {
        asked: "to",
        replies: brief.likes?.includes("nature")
          ? ["Marrakech", "Nairobi", "Dubai"]
          : ["Marrakech", "Zanzibar", "Dubai"],
      },
    );
  }

  const isComplete = knownTopics(brief).length === TOPICS.length;
  if (canPlan(brief) && (reading.wantsPlan || isComplete)) {
    return makePlan(next, today, heard.join(" "));
  }

  const topic = TOPICS.find((name) => !isKnown(brief, name)) ?? "to";
  const { question, replies } = askAbout(topic, brief, today);
  const isFirst = chat.messages.length === 1;
  const nothing = isFirst
    ? "I'd love to help you plan it."
    : "I didn't quite get that.";
  return say(
    next,
    { text: heard.join(" ") || nothing, question },
    { asked: topic, replies },
  );
}

export function chatReducer(chat: TripChat, action: ChatAction): TripChat {
  switch (action.type) {
    case "send":
      // One answer at a time.
      if (chat.isThinking || !action.text.trim()) return chat;
      return {
        ...chat,
        isThinking: true,
        replies: [],
        messages: [
          ...chat.messages,
          {
            from: "user",
            text: action.text.trim(),
            isAboutFlight: action.isAboutFlight,
          },
        ],
      };
    case "answer":
      return chat.isThinking
        ? answerMessage(chat, action.today, action.flights)
        : chat;
    case "makePlan":
      return makePlan(chat, action.today);
    case "swap":
      return {
        ...chat,
        swaps: { ...chat.swaps, [action.key]: action.activity },
      };
    case "chooseStay":
      return { ...chat, stay: action.stay };
    case "switchFlight":
      return switchFlight(chat, action.offer, action.current);
    case "removeFlight":
      return removeFlight(chat);
    case "addFlight":
      return addFlight(chat);
  }
}
