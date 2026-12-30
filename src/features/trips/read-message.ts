import { AIRPORTS } from "@/features/flights/places";
import { DAYS_ON_SALE, isAllowedGroup } from "@/features/flights/search";
import { addDays, addMonths } from "@/features/flights/time";
import type { AirportCode, GroupSize } from "@/features/flights/types";
import { isGuideCode } from "./data/sample-guides";
import type { FlightWish } from "./flight-choices";
import type { GuideCode, Like, Topic, TripBrief } from "./types";

/**
 * Stands in for the real AI: it finds places, dates, people and interests in a
 * message by looking for words it knows.
 */

/** The shortest and longest trips the sample guides have ideas for. */
export const MIN_DAYS = 2;
export const MAX_DAYS = 5;

/** Something the planner understood but can't do. */
export type Problem =
  | { type: "no-guide"; place: string }
  | { type: "same-city"; place: string }
  | { type: "days"; asked: number }
  | { type: "group" }
  | { type: "date" };

export interface Reading {
  /** Only what the message says something about. */
  changes: Partial<TripBrief>;
  problems: Problem[];
  /** Set when a country has several cities to choose from. */
  choice?: { topic: "to" | "from"; country: string; codes: AirportCode[] };
  /** Asks for ideas on where to go. */
  wantsIdeas: boolean;
  /** Asks to fill in the rest and make the plan. */
  wantsPlan: boolean;
  wantsStay: boolean;
  /** Asks for another flight. */
  flightWish: FlightWish | null;
  /** Wants to change something without saying to what. */
  wantsToChange: Topic | null;
}

const plain = (text: string): string =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[’']/g, "")
    .toLowerCase();

const NUMBERS = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
];
const NUMBER = `(\\d{1,2}|an?|${NUMBERS.join("|")})`;

function readNumber(word: string): number {
  if (/^an?$/.test(word)) return 1;
  const index = NUMBERS.indexOf(word);
  return index === -1 ? Number(word) : index;
}

/** The number in front of a word, such as 3 in "3 days". */
function countOf(text: string, words: string): number | null {
  const match = text.match(new RegExp(`\\b${NUMBER}[\\s-]+(?:${words})\\b`));
  return match && readNumber(match[1]);
}

// Places

const CODES = Object.keys(AIRPORTS) as AirportCode[];
const OTHER_CITY_NAMES: Record<string, AirportCode> = {
  marrakesh: "RAK",
  "stone town": "ZNZ",
  nyc: "JFK",
};
const OTHER_COUNTRY_NAMES: Record<string, string> = {
  "united kingdom": "UK",
  england: "UK",
  britain: "UK",
  emirates: "UAE",
  "united arab emirates": "UAE",
  usa: "US",
  america: "US",
  "united states": "US",
};

interface Mention {
  start: number;
  end: number;
  name: string;
  codes: AirportCode[];
}

const PLACE_NAMES: [string, Omit<Mention, "start" | "end">][] = [
  ...CODES.map((code): [string, Omit<Mention, "start" | "end">] => [
    plain(AIRPORTS[code].city),
    { name: AIRPORTS[code].city, codes: [code] },
  ]),
  ...Object.entries(OTHER_CITY_NAMES).map(
    ([word, code]): [string, Omit<Mention, "start" | "end">] => [
      word,
      { name: AIRPORTS[code].city, codes: [code] },
    ],
  ),
  ...[
    // "us" is left out, because "two of us" isn't a country.
    ...new Set(CODES.map((code) => AIRPORTS[code].country)),
  ]
    .filter((country) => country !== "US")
    .map((country): [string, string] => [plain(country), country])
    .concat(Object.entries(OTHER_COUNTRY_NAMES))
    .map(([word, country]): [string, Omit<Mention, "start" | "end">] => [
      word,
      {
        name: country,
        codes: CODES.filter((code) => AIRPORTS[code].country === country),
      },
    ]),
];

function findPlaces(text: string): Mention[] {
  const found = PLACE_NAMES.flatMap(([word, place]) =>
    [...text.matchAll(new RegExp(`\\b${word}\\b`, "g"))].map((match) => ({
      ...place,
      start: match.index,
      end: match.index + word.length,
    })),
  ).toSorted((a, b) => a.start - b.start || b.end - a.end);
  // "Cape Town, South Africa" is one place, and the city says more.
  return found.filter((place, index) => {
    const before = found[index - 1];
    return !(
      before &&
      place.start - before.end <= 3 &&
      place.codes.length > 0 &&
      before.codes.every((code) => place.codes.includes(code))
    );
  });
}

function readPlaces(
  text: string,
  brief: TripBrief,
  asked: Topic | null,
): Pick<Reading, "choice"> & {
  changes: Pick<Partial<TripBrief>, "to" | "from">;
  problems: Problem[];
} {
  const changes: Pick<Partial<TripBrief>, "to" | "from"> = {};
  const problems: Problem[] = [];
  let choice: Reading["choice"];
  const places = findPlaces(text);

  for (const [index, place] of places.entries()) {
    const before = text.slice(0, place.start);
    const next = places[index + 1];
    const isStart =
      /\b(from|leaving|departing|based in|live in|out of)\s*$/.test(before) ||
      // "Lagos to Dubai"
      (next !== undefined &&
        /^\s*(to|-|–|→)\s*$/.test(text.slice(place.end, next.start)));
    const isGoal = /\b(to|in|visit|around|explore|see)\s*$/.test(before);
    const answersFrom =
      !isGoal &&
      (asked === "from" ||
        (brief.to !== null &&
          brief.from === null &&
          !place.codes.some(isGuideCode)));

    if (isStart || answersFrom) {
      if (place.codes.length > 1) {
        choice = { topic: "from", country: place.name, codes: place.codes };
      } else {
        changes.from = place.codes[0];
      }
      continue;
    }
    if (changes.to || choice?.topic === "to") continue;
    const guided = place.codes.filter(isGuideCode);
    if (guided.length === 0) {
      problems.push({ type: "no-guide", place: place.name });
    } else if (guided.length > 1) {
      choice = { topic: "to", country: place.name, codes: guided };
    } else {
      changes.to = guided[0] as GuideCode;
    }
  }

  const to = changes.to ?? brief.to;
  const from = changes.from ?? brief.from;
  if (to && to === from) {
    problems.push({ type: "same-city", place: AIRPORTS[to].city });
    if (changes.to) delete changes.to;
    else delete changes.from;
  }
  return { changes, problems, choice };
}

// Dates

const MONTH_NAMES = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];
const MONTH = `(${MONTH_NAMES.map((name) =>
  name.length > 4 ? `${name}|${name.slice(0, 3)}` : name,
).join("|")}|sept)`;
const DAY = "(\\d{1,2})(?:st|nd|rd|th)?";
const TO = "\\s*(?:-|–|to|until|till)\\s*";

const monthNumber = (name: string): number =>
  MONTH_NAMES.findIndex((month) => month.startsWith(name.slice(0, 3))) + 1;

/** The next time this day of the year comes, or null if it doesn't exist. */
function nextDate(day: number, month: number, today: string): string | null {
  const thisYear = Number(today.slice(0, 4));
  const dates = [thisYear, thisYear + 1].map((year) => {
    const time = Date.UTC(year, month - 1, day);
    return new Date(time).toISOString().slice(0, 10);
  });
  if (day < 1 || Number(dates[0].slice(5, 7)) !== month) return null;
  return dates[0] < today ? dates[1] : dates[0];
}

const daysBetween = (first: string, last: string): number =>
  (Date.parse(last) - Date.parse(first)) / 86_400_000 + 1;

interface DateReading {
  when?: string;
  days?: number;
  back?: string;
  isUnknown?: boolean;
}

/** A month with too few days left means the one next year. */
function nextMonth(month: number, today: string): string {
  const year = Number(today.slice(0, 4));
  const text = `${year}-${String(month).padStart(2, "0")}`;
  const lastDay = addDays(`${addMonths(text, 1)}-01`, -1);
  return lastDay < addDays(today, 3) ? addMonths(text, 12) : text;
}

function readWhen(
  text: string,
  asked: Topic | null,
  today: string,
): DateReading {
  const between = (first: string | null, last: string | null) =>
    first && last && last > first
      ? { when: first, days: daysBetween(first, last), back: last }
      : { isUnknown: true };
  const range =
    text.match(new RegExp(`\\b${DAY}${TO}${DAY}\\s+(?:of\\s+)?${MONTH}\\b`)) ??
    null;
  if (range) {
    const month = monthNumber(range[3]);
    return between(
      nextDate(Number(range[1]), month, today),
      nextDate(Number(range[2]), month, today),
    );
  }
  const otherRange = text.match(
    new RegExp(`\\b${MONTH}\\s+${DAY}${TO}(?:${MONTH}\\s+)?${DAY}\\b`),
  );
  if (otherRange) {
    const [, month, first, lastMonth, last] = otherRange;
    return between(
      nextDate(Number(first), monthNumber(month), today),
      nextDate(Number(last), monthNumber(lastMonth ?? month), today),
    );
  }
  const written = text.match(/\b\d{4}-\d{2}-\d{2}\b/);
  if (written) return { when: written[0] };

  const day = text.match(new RegExp(`\\b${DAY}\\s+(?:of\\s+)?${MONTH}\\b`));
  const otherDay = text.match(new RegExp(`\\b${MONTH}\\s+${DAY}\\b`));
  if (day || otherDay) {
    const number = Number(day ? day[1] : otherDay![2]);
    const month = monthNumber(day ? day[2] : otherDay![1]);
    const date = nextDate(number, month, today);
    return date ? { when: date } : { isUnknown: true };
  }

  const later = text.match(
    new RegExp(`\\bin ${NUMBER}\\s+(day|week|month)s?\\b`),
  );
  if (later) {
    const count = readNumber(later[1]);
    if (later[2] === "month") {
      return { when: addMonths(today.slice(0, 7), count) };
    }
    return { when: addDays(today, count * (later[2] === "week" ? 7 : 1)) };
  }
  if (/\btomorrow\b/.test(text)) return { when: addDays(today, 1) };
  if (/\bnext week\b/.test(text)) return { when: addDays(today, 7) };
  if (/\b(last[- ]minute|this week|soon|as soon as)\b/.test(text)) {
    return { when: addDays(today, 3) };
  }
  if (/\bnext month\b/.test(text)) {
    return { when: addMonths(today.slice(0, 7), 1) };
  }

  const month = text.match(new RegExp(`\\b${MONTH}\\b`));
  // "May" and "march" are also everyday words.
  const isEverydayWord = month && /^(may|mar|march|sun)$/.test(month[1]);
  const isAlone = month && text.trim() === month[1];
  const isMonth =
    month &&
    (!isEverydayWord ||
      isAlone ||
      new RegExp(
        `\\b(in|this|next|early|late|mid|during|for|of) ${month[1]}\\b`,
      ).test(text));
  if (isMonth) return { when: nextMonth(monthNumber(month[1]), today) };

  const isFlexible =
    /\b(flexible|any ?time|whenever|any dates?|cheapest)\b/.test(text) ||
    (asked === "when" && /\b(not sure|dont know|no idea|skip)\b/.test(text));
  return isFlexible ? { when: addMonths(today.slice(0, 7), 1) } : {};
}

function readDays(text: string): number | null {
  // "In 2 weeks" says when, not for how long.
  const rest = text.replace(
    new RegExp(`\\bin ${NUMBER}\\s+(day|week|month)s?\\b`),
    "",
  );
  const days = countOf(rest, "days?");
  if (days) return days;
  const nights = countOf(rest, "nights?");
  if (nights) return nights + 1;
  const weeks = countOf(rest, "weeks?");
  if (weeks) return weeks * 7;
  return /\bweekend\b/.test(rest) ? 3 : null;
}

// People

function readGroup(text: string, asked: Topic | null): GroupSize | null {
  const alone =
    /\b(just me|only me|solo|alone|by myself|on my own|myself)\b/.test(text);
  if (alone) return { adult: 1, child: 0, infant: 0 };

  const child = countOf(text, "kids?|child|children") ?? 0;
  const infant = countOf(text, "bab(?:y|ies)|infants?") ?? 0;
  const adults = countOf(text, "adults?");
  const isPair =
    /\b(couple|partner|wife|husband|girlfriend|boyfriend|honeymoon|both of us)\b/.test(
      text,
    );
  if (adults !== null) return { adult: adults, child, infant };

  const family = text.match(new RegExp(`\\bfamily of ${NUMBER}\\b`));
  if (family) {
    const total = readNumber(family[1]);
    const adult = Math.min(2, total);
    return { adult, child: total - adult, infant: 0 };
  }
  const friends = text.match(new RegExp(`\\bwith ${NUMBER} friends?\\b`));
  if (friends) return { adult: readNumber(friends[1]) + 1, child, infant };
  if (isPair) return { adult: 2, child, infant };

  const people = countOf(text, "people|persons?|travell?ers?|of us|friends");
  if (people !== null) {
    const adult = people - child - infant;
    return { adult: Math.max(adult, 1), child, infant };
  }
  if (child || infant) return { adult: 1, child, infant };

  const onlyNumber = text.match(new RegExp(`^\\W*${NUMBER}\\W*$`));
  return asked === "who" && onlyNumber
    ? { adult: readNumber(onlyNumber[1]), child: 0, infant: 0 }
    : null;
}

// Interests

const LIKE_WORDS: Record<Like, RegExp> = {
  food: /\b(food|foodie|eat|eating|restaurants?|cuisine|cooking|street food)\b/,
  culture:
    /\b(culture|cultural|history|historic|museums?|arts?|architecture|music|sightseeing)\b/,
  nature:
    /\b(nature|outdoors?|safari|wildlife|hik(e|es|ing)|mountains?|desert|animals|road trip|adventure)\b/,
  shopping: /\b(shop|shops|shopping|markets?|souks?|malls?)\b/,
  relaxing: /\b(relax|relaxing|relaxed|beach|beaches|spa|pool|chill|calm)\b/,
};

function readLikes(text: string, asked: Topic | null): Like[] | null {
  if (
    /\b(bit of everything|everything|no preference)\b/.test(text) ||
    (asked === "likes" &&
      /\b(anything|not sure|dont know|dont mind|skip|no)\b/.test(text))
  ) {
    return [];
  }
  const likes = (Object.keys(LIKE_WORDS) as Like[]).filter((like) =>
    LIKE_WORDS[like].test(text),
  );
  return likes.length > 0 ? likes : null;
}

function readWish(text: string): Topic | null {
  if (!/\b(change|different|another|other|edit)\b/.test(text)) return null;
  if (/\b(dates?|days?|month|when)\b/.test(text)) return "when";
  if (/\b(travell?ers?|people|who|group)\b/.test(text)) return "who";
  if (/\b(city|place|destination|somewhere|country)\b/.test(text)) return "to";
  return null;
}

const FLIGHT_WORDS =
  /\b(flights?|fly|flying|planes?|airlines?|land|landing|stops?|stopover|layovers?|take ?off)\b/;
const FLIGHT_WISHES: [FlightWish, RegExp][] = [
  [
    "direct",
    /\b(direct|non ?-?stop|no (stops?|layovers?|waits?)|without (a |any )?(stops?|layovers?|wait(ing)?))\b/,
  ],
  ["earlier", /\b(earlier|sooner|earliest)\b/],
  ["later", /\b(later|latest)\b/],
  ["cheaper", /\b(cheap|cheaper|cheapest|cost less|less money)\b/],
  [
    "faster",
    /\b(faster|fastest|quicker|quickest|shorter|shortest|less waiting|shorter wait)\b/,
  ],
  ["other", /\b(another|different|other|change|better|switch)\b/],
];

/** Everyday words such as "earlier" only count when it is about a flight. */
function readFlightWish(
  text: string,
  isAboutFlight: boolean,
): FlightWish | null {
  if (!isAboutFlight && !FLIGHT_WORDS.test(text)) return null;
  return FLIGHT_WISHES.find(([, words]) => words.test(text))?.[0] ?? null;
}

/** Everything the planner can use from one message. */
export function readMessage(
  message: string,
  brief: TripBrief,
  asked: Topic | null,
  today: string,
  isAboutFlight = false,
): Reading {
  const text = plain(message);
  const flightWish = readFlightWish(text, isAboutFlight);
  const { changes: places, problems, choice } = readPlaces(text, brief, asked);
  const changes: Partial<TripBrief> = { ...places };

  // "The cheapest flight" is a wish, not the cheapest day of a month.
  const date = readWhen(
    flightWish ? text.replace(/\bcheapest\b/, "") : text,
    asked,
    today,
  );
  const { when } = date;
  if (when) {
    const isOnSale =
      when >= today.slice(0, when.length) &&
      when <= addDays(today, DAYS_ON_SALE - MAX_DAYS).slice(0, when.length);
    if (isOnSale) changes.when = when;
    else problems.push({ type: "date" });
  } else if (date.isUnknown) {
    problems.push({ type: "date" });
  }

  const days = date.days ?? readDays(text);
  if (days !== null && days !== undefined) {
    changes.days = Math.min(MAX_DAYS, Math.max(MIN_DAYS, days));
    if (changes.days !== days) problems.push({ type: "days", asked: days });
  }

  // A new date or length means the earlier day to fly back no longer holds.
  if (changes.when || changes.days) {
    const isPossible = changes.when && changes.days === days;
    changes.back = (isPossible && date.back) || null;
  }

  const group = readGroup(text, asked);
  if (group) {
    if (isAllowedGroup(group)) changes.group = group;
    else problems.push({ type: "group" });
  }

  const likes = readLikes(text, asked);
  if (likes) changes.likes = likes;

  return {
    changes,
    problems,
    choice,
    wantsIdeas:
      /\b(inspire|surprise me|ideas?|recommend|suggest|anywhere|somewhere|where (should|can|to)|not sure|dont know|road trip)\b/.test(
        text,
      ),
    wantsPlan:
      /\b(plan it for me|you decide|you choose|go ahead|generate|build it|fill in the rest)\b/.test(
        text,
      ),
    wantsStay:
      /\b(hotels?|(a|the|my) stay|places? to stay|riad|accommodation|somewhere to (stay|sleep)|rooms?)\b/.test(
        text,
      ),
    flightWish,
    wantsToChange: readWish(text),
  };
}
