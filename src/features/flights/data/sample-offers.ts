import { firstLeg, landingTime, lastLeg } from "../journey";
import { AIRPORTS } from "../places";
import { departDateOf, shiftDates, tripType, writeReference } from "../search";
import { addMinutes, dateParts } from "../time";
import type {
  AirlineId,
  AirportCode,
  Cabin,
  DateOffers,
  FlightSearch,
  Journey,
  Leg,
  Offer,
  SearchedFlight,
  TripType,
} from "../types";

/** Naira per traveller, for a return trip between Lagos and London. */
const TAXES = 230_000;
const FLEXIBLE_TICKET = 60_000;

/** What each day of the week adds to the fare. */
const DAY_PRICES: Record<string, number> = {
  Mon: 40_000,
  Tue: 20_000,
  Wed: 60_000,
  Thu: 30_000,
  Fri: 0,
  Sat: 90_000,
  Sun: 110_000,
};

/** Each flight's share of a return fare. */
const FLIGHT_SHARE: Record<TripType, number> = {
  return: 0.5,
  "one-way": 0.6,
  "multi-city": 0.55,
};

const CABIN_PRICES: Record<Cabin, number> = {
  economy: 1,
  premium: 1.6,
  business: 3.2,
};

/** Days either side of the search that the results page shows. */
const DAYS_AROUND = [-2, -1, 0, 1, 2];
/** Shortest time between landing and the next flight searched for. */
const TURNAROUND_MINUTES = 90;
/** A stop is left out when it makes the trip this much longer. */
const LONGEST_DETOUR = 1.7;
const LAGOS_TO_LONDON_KM = 5_000;

/** Airports without a terminal here are given Terminal 1. */
const TERMINALS: Partial<Record<AirportCode, string>> = {
  LOS: "Terminal 2",
  LHR: "Terminal 4",
  CDG: "Terminal 2E",
  ADD: "Terminal 2",
  MAD: "Terminal 4",
  DXB: "Terminal 3",
  JFK: "Terminal 4",
};
export const terminalOf = (airport: AirportCode): string =>
  TERMINALS[airport] ?? "Terminal 1";

interface SamplePlane {
  airline: AirlineId;
  /** Flight numbers out and back. */
  numbers: [string, string];
  /** From Lagos to London. Other routes go by distance. */
  minutes: number;
}

interface SampleOffer {
  airline: AirlineId;
  /** Base fare plus taxes for a return trip on the cheapest day. */
  price: number;
  /** Local departure times out and back. */
  departs: [string, string];
  /** Planes from Lagos to London, in order. */
  planes: SamplePlane[];
  /** Where the first plane lands when there are two. */
  stop?: { airport: AirportCode; minutes: number };
  noCheckedBag?: boolean;
  noWifi?: boolean;
}

const SAMPLE_OFFERS: SampleOffer[] = [
  {
    airline: "air-france",
    price: 1_180_000,
    departs: ["23:00", "10:30"],
    planes: [
      {
        airline: "royal-air-maroc",
        numbers: ["AT554", "AT555"],
        minutes: 270,
      },
      {
        airline: "british-airways",
        numbers: ["BA801", "BA800"],
        minutes: 190,
      },
    ],
    stop: { airport: "CMN", minutes: 220 },
  },
  {
    airline: "southwest",
    price: 1_240_000,
    departs: ["23:55", "09:15"],
    planes: [
      { airline: "southwest", numbers: ["WN240", "WN241"], minutes: 650 },
    ],
  },
  {
    airline: "klm",
    price: 1_240_000,
    departs: ["22:50", "14:20"],
    planes: [
      { airline: "klm", numbers: ["KL588", "KL587"], minutes: 395 },
      { airline: "klm", numbers: ["KL1007", "KL1020"], minutes: 80 },
    ],
    stop: { airport: "AMS", minutes: 85 },
    noCheckedBag: true,
  },
  {
    airline: "united",
    price: 1_290_000,
    departs: ["23:00", "12:05"],
    planes: [
      { airline: "united", numbers: ["UA613", "UA612"], minutes: 385 },
      { airline: "united", numbers: ["UA907", "UA906"], minutes: 80 },
    ],
    stop: { airport: "CDG", minutes: 185 },
  },
  {
    airline: "lufthansa",
    price: 1_360_000,
    departs: ["22:20", "07:40"],
    planes: [
      { airline: "lufthansa", numbers: ["LH569", "LH568"], minutes: 395 },
      { airline: "lufthansa", numbers: ["LH900", "LH901"], minutes: 105 },
    ],
    stop: { airport: "FRA", minutes: 90 },
  },
  {
    airline: "american",
    price: 1_360_000,
    departs: ["23:55", "16:45"],
    planes: [
      { airline: "american", numbers: ["AA730", "AA731"], minutes: 270 },
      { airline: "american", numbers: ["AA732", "AA733"], minutes: 190 },
    ],
    stop: { airport: "CMN", minutes: 220 },
  },
  {
    airline: "virgin-atlantic",
    price: 1_420_000,
    departs: ["10:55", "22:30"],
    planes: [
      { airline: "virgin-atlantic", numbers: ["VS412", "VS411"], minutes: 400 },
    ],
  },
  {
    airline: "ethiopian",
    price: 1_530_000,
    departs: ["13:40", "20:10"],
    planes: [
      { airline: "ethiopian", numbers: ["ET900", "ET901"], minutes: 295 },
      { airline: "ethiopian", numbers: ["ET700", "ET701"], minutes: 325 },
    ],
    stop: { airport: "ADD", minutes: 60 },
  },
  {
    airline: "air-peace",
    price: 1_530_000,
    departs: ["13:40", "11:50"],
    planes: [
      { airline: "air-peace", numbers: ["P7560", "P7561"], minutes: 270 },
      { airline: "air-peace", numbers: ["P7562", "P7563"], minutes: 190 },
    ],
    stop: { airport: "CMN", minutes: 220 },
    noWifi: true,
  },
];

function kmBetween(from: AirportCode, to: AirportCode): number {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const [lat1, lon1] = AIRPORTS[from].position.map(radians);
  const [lat2, lon2] = AIRPORTS[to].position.map(radians);
  const h =
    Math.sin((lat2 - lat1) / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin((lon2 - lon1) / 2) ** 2;
  return 2 * 6_371 * Math.asin(Math.sqrt(h));
}

/** Half an hour to climb and land, plus the distance, to the nearest 5. */
const minutesBetweenAirports = (from: AirportCode, to: AirportCode): number =>
  Math.round((30 + kmBetween(from, to) / 13.5) / 5) * 5;

/** The route the sample flights were designed for. */
const isLagosLondon = ({ from, to }: SearchedFlight): boolean =>
  (from === "LOS" && to === "LHR") || (from === "LHR" && to === "LOS");

interface Hop {
  plane: SamplePlane;
  from: AirportCode;
  to: AirportCode;
  minutes: number;
}

/** The planes an airline would use, or null if it doesn't fly there. */
function planHops(sample: SampleOffer, flight: SearchedFlight): Hop[] | null {
  const { from, to } = flight;
  const stop = sample.stop?.airport;
  if (isLagosLondon(flight)) {
    const route = stop ? [from, stop, to] : [from, to];
    const planes = from === "LOS" ? sample.planes : sample.planes.toReversed();
    return planes.map((plane, index) => ({
      plane,
      from: route[index],
      to: route[index + 1],
      minutes: plane.minutes,
    }));
  }

  const hop = (plane: SamplePlane, a: AirportCode, b: AirportCode): Hop => ({
    plane,
    from: a,
    to: b,
    minutes: minutesBetweenAirports(a, b),
  });
  const isOnTheWay =
    stop &&
    stop !== from &&
    stop !== to &&
    kmBetween(from, stop) + kmBetween(stop, to) <=
      kmBetween(from, to) * LONGEST_DETOUR;
  if (isOnTheWay) {
    return [hop(sample.planes[0], from, stop), hop(sample.planes[1], stop, to)];
  }
  // Trips that put two airlines together only work with a stop.
  const [plane] = sample.planes;
  return plane.airline === sample.airline ? [hop(plane, from, to)] : null;
}

/** Later flights on a trip get their own numbers: BA801 becomes BA821. */
function flightNumber(plane: SamplePlane, direction: 0 | 1, index: number) {
  const pair = Math.floor(index / 2);
  if (pair === 0) return plane.numbers[direction];
  return plane.numbers[direction].replace(/\d+$/, (digits) =>
    String(Number(digits) + pair * 20),
  );
}

function buildJourney(
  sample: SampleOffer,
  flight: SearchedFlight,
  index: number,
): Journey | null {
  const hops = planHops(sample, flight);
  if (!hops) return null;
  const isReturnDirection = isLagosLondon(flight)
    ? flight.from === "LHR"
    : index % 2 === 1;
  const direction = isReturnDirection ? 1 : 0;

  let departs = `${flight.date}T${sample.departs[direction]}`;
  const legs = hops.map(({ plane, from, to, minutes }): Leg => {
    const arrives = landingTime(departs, minutes, from, to);
    const leg = {
      airline: plane.airline,
      flightNumber: flightNumber(plane, direction, index),
      from,
      fromTerminal: terminalOf(from),
      to,
      toTerminal: terminalOf(to),
      departs,
      arrives,
      minutes,
    };
    departs = addMinutes(arrives, sample.stop?.minutes ?? 0);
    return leg;
  });
  return { legs };
}

/** How a trip's price compares with a return trip from Lagos to London. */
function priceScale(search: FlightSearch): number {
  const share = FLIGHT_SHARE[tripType(search)];
  const flights = search.flights.reduce((total, flight) => {
    const distance = isLagosLondon(flight)
      ? 1
      : 0.15 + (0.85 * kmBetween(flight.from, flight.to)) / LAGOS_TO_LONDON_KM;
    return total + distance * share;
  }, 0);
  return flights * CABIN_PRICES[search.cabin];
}

const toThousands = (amount: number): number =>
  Math.round(amount / 1_000) * 1_000;

function buildOffer(sample: SampleOffer, search: FlightSearch): Offer | null {
  const journeys: Journey[] = [];
  for (const [index, flight] of search.flights.entries()) {
    const journey = buildJourney(sample, flight, index);
    if (!journey) return null;
    const before = journeys.at(-1);
    if (before) {
      const ready = addMinutes(lastLeg(before).arrives, TURNAROUND_MINUTES);
      if (firstLeg(journey).departs < ready) return null;
    }
    journeys.push(journey);
  }

  const scale = priceScale(search);
  const extra = DAY_PRICES[dateParts(departDateOf(search)).weekday];
  return {
    reference: writeReference(sample.airline, search),
    search,
    airline: sample.airline,
    journeys,
    baseFare: toThousands((sample.price - TAXES + extra) * scale),
    taxes: toThousands(TAXES * scale),
    flexibleTicket: toThousands(FLEXIBLE_TICKET * scale),
    cabin: search.cabin,
    cabinBagKg: 10,
    checkedBag: sample.noCheckedBag ? null : { count: 2, kg: 23 },
    hasWifi: !sample.noWifi,
  };
}

export function sampleOffers(search: FlightSearch): Offer[] {
  return SAMPLE_OFFERS.map((sample) => buildOffer(sample, search)).filter(
    (offer) => offer !== null,
  );
}

/** Offers for the dates searched for, and the days around them. */
export function sampleDateOffers(search: FlightSearch): DateOffers[] {
  return DAYS_AROUND.map((days) => {
    const shifted = shiftDates(search, days);
    return { search: shifted, offers: sampleOffers(shifted) };
  });
}
