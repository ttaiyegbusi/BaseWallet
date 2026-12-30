import type { AirportCode, GroupSize, Offer } from "@/features/flights/types";

/** What someone can enjoy on a trip. */
export type Like = "culture" | "food" | "nature" | "shopping" | "relaxing";

export type Slot = "morning" | "afternoon" | "evening";

export interface Activity {
  name: string;
  note: string;
  like: Like;
}

export interface Stay {
  name: string;
  note: string;
  /** Naira for one room. */
  perNight: number;
}

/** The cities with a sample plan. */
export type GuideCode = Extract<
  AirportCode,
  "RAK" | "CMN" | "LHR" | "DXB" | "ACC" | "NBO" | "ZNZ"
>;

/** What the planner knows about a city. */
export interface Guide {
  /** Finishes "Marrakech it is." in the chat. */
  welcome: string;
  picture: string;
  /** Describes the picture. */
  pictureAlt: string;
  stays: Stay[];
  /** One for each day of the longest trip, best first. */
  activities: Record<Slot, Activity[]>;
}

/** What the user has told the planner. Null is not known yet. */
export interface TripBrief {
  to: GuideCode | null;
  from: AirportCode | null;
  group: GroupSize | null;
  /** The day to leave, or a whole month for its cheapest day. */
  when: string | null;
  days: number | null;
  /** The day to fly back, when the user gave one. It decides over `days`. */
  back: string | null;
  /** Empty means a bit of everything. */
  likes: Like[] | null;
}

/** The things on the checklist, in the order they are asked. */
export type Topic = "to" | "from" | "who" | "when" | "likes";

export interface Message {
  from: "user" | "planner";
  text: string;
  /** Asked at the end, and shown in bold. */
  question?: string;
  /** Sent while the flight was tagged in the message box. */
  isAboutFlight?: boolean;
}

export interface TripChat {
  /** The first message, which is also in the address. */
  ask: string;
  messages: Message[];
  brief: TripBrief;
  /** What the last question was about. */
  asked: Topic | null;
  /** Answers to choose with one press. */
  replies: string[];
  /** The last message has no answer yet. */
  isThinking: boolean;
  isPlanned: boolean;
  /** Activities chosen instead of the suggested ones, by `slotKey`. */
  swaps: Record<string, string>;
  /** The name of the stay added to the trip. */
  stay: string | null;
  /** The flights chosen instead of the ones the planner picked. */
  flight: Offer | null;
  /** The user took the flights out of the trip. */
  hasNoFlight: boolean;
  /** Flights the planner found, waiting for a yes or a no. */
  offered: { offer: Offer; current: Offer } | null;
}
