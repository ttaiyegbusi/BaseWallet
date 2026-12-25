import { AIRPORTS } from "../places";
import { addDays, addMinutes } from "../time";
import type {
  AirlineId,
  AirportCode,
  DateOffers,
  Journey,
  Leg,
  Offer,
} from "../types";

/** The dates searched for. */
export const SEARCHED_DATE = "2026-11-13";
const NIGHTS_AWAY = 2;
const TAXES = 230_000;
const FLEXIBLE_TICKET = 60_000;

/** Days either side of the searched date, and what they add to every fare. */
const DATE_PRICES = [
  { days: -2, extra: 60_000 },
  { days: -1, extra: 30_000 },
  { days: 0, extra: 0 },
  { days: 1, extra: 90_000 },
  { days: 2, extra: 110_000 },
];

const TERMINALS: Record<AirportCode, string> = {
  LOS: "Terminal 2",
  LHR: "Terminal 4",
  CMN: "Terminal 1",
  CDG: "Terminal 2E",
  AMS: "Terminal 1",
  FRA: "Terminal 1",
  ADD: "Terminal 2",
};

interface SamplePlane {
  airline: AirlineId;
  /** Flight numbers out and back. */
  numbers: [string, string];
  minutes: number;
}

interface SampleOffer {
  airline: AirlineId;
  /** Base fare plus taxes on the searched date. */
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

function buildJourney(
  sample: SampleOffer,
  direction: 0 | 1,
  date: string,
): Journey {
  const stops: AirportCode[] = sample.stop ? [sample.stop.airport] : [];
  const route: AirportCode[] = ["LOS", ...stops, "LHR"];
  const planes = [...sample.planes];
  if (direction === 1) {
    route.reverse();
    planes.reverse();
  }

  let departs = `${date}T${sample.departs[direction]}`;
  const legs = planes.map((plane, index): Leg => {
    const from = route[index];
    const to = route[index + 1];
    const clockChange =
      (AIRPORTS[to].utcOffset - AIRPORTS[from].utcOffset) * 60;
    const arrives = addMinutes(departs, plane.minutes + clockChange);
    const leg = {
      airline: plane.airline,
      flightNumber: plane.numbers[direction],
      from,
      fromTerminal: TERMINALS[from],
      to,
      toTerminal: TERMINALS[to],
      departs,
      arrives,
      minutes: plane.minutes,
    };
    departs = addMinutes(arrives, sample.stop?.minutes ?? 0);
    return leg;
  });
  return { legs };
}

function buildOffer(
  sample: SampleOffer,
  departDate: string,
  returnDate: string,
  extra: number,
): Offer {
  return {
    reference: `${sample.airline}-${departDate}`,
    airline: sample.airline,
    outbound: buildJourney(sample, 0, departDate),
    inbound: buildJourney(sample, 1, returnDate),
    baseFare: sample.price - TAXES + extra,
    taxes: TAXES,
    flexibleTicket: FLEXIBLE_TICKET,
    cabin: "economy",
    cabinBagKg: 10,
    checkedBag: sample.noCheckedBag ? null : { count: 2, kg: 23 },
    hasWifi: !sample.noWifi,
  };
}

export const sampleDateOffers: DateOffers[] = DATE_PRICES.map(
  ({ days, extra }) => {
    const departDate = addDays(SEARCHED_DATE, days);
    const returnDate = addDays(departDate, NIGHTS_AWAY);
    return {
      departDate,
      returnDate,
      offers: SAMPLE_OFFERS.map((sample) =>
        buildOffer(sample, departDate, returnDate, extra),
      ),
    };
  },
);
