import { terminalOf } from "@/features/flights/data/sample-offers";
import { landingTime } from "@/features/flights/journey";
import { addMinutes } from "@/features/flights/time";
import type {
  AirlineId,
  AirportCode,
  Journey,
  Leg,
} from "@/features/flights/types";
import type { FlightSeats } from "@/features/seats/rules";
import type {
  BookedPassenger,
  Booking,
  BookingStatus,
  Payment,
} from "../types";

const BOARDING_MINUTES = 45;
const TICKET_EMAIL = "adaeze@example.com";

const adult = (
  id: string,
  fullName: string,
  gender: string,
  birthDate: string,
): BookedPassenger => ({ id, type: "adult", fullName, gender, birthDate });

const chinedu = adult("p1", "Chinedu Holy Obi", "Male", "14-03-1984");
const ikenna = adult("p2", "Ikenna Joy Obi", "Female", "02-09-1987");
const ngozi = adult("p3", "Ngozi Shali Obi", "Female", "21-06-1990");

interface SampleFlight {
  number: string;
  departs: string;
  /** One for each passenger. Nobody has a seat when it is left out. */
  seats?: FlightSeats;
}

interface SampleBooking {
  reference: string;
  status: BookingStatus;
  airline: AirlineId;
  aircraft: string;
  /** Every airport on the way out, in order. */
  route: AirportCode[];
  /** Minutes flown between each pair of airports. */
  minutes: number[];
  /** Time on the ground at each stop. */
  stopMinutes?: number;
  out: SampleFlight;
  back?: SampleFlight;
  gate?: string;
  passengers: BookedPassenger[];
  payment: Payment;
}

const SAMPLE_BOOKINGS: SampleBooking[] = [
  {
    reference: "K3RM9A",
    status: "on-time",
    airline: "virgin-atlantic",
    aircraft: "Airbus A330-900",
    route: ["LOS", "CMN", "LHR"],
    minutes: [270, 190],
    stopMinutes: 190,
    out: {
      number: "VS414",
      departs: "2026-12-29T09:45",
      seats: ["12B", null, null],
    },
    back: {
      number: "VS415",
      departs: "2027-01-08T10:30",
      seats: ["12B", null, null],
    },
    gate: "B7",
    passengers: [chinedu, ikenna, ngozi],
    payment: {
      status: "paid",
      amount: 2_850_000,
      account: "Basewallet",
      date: "2026-12-17T14:32",
      transactionId: "BW-TX-88213",
    },
  },
  {
    reference: "P7TW2C",
    status: "awaiting-payment",
    airline: "virgin-atlantic",
    aircraft: "Airbus A330-900",
    route: ["LHR", "CDG"],
    minutes: [80],
    out: { number: "VS382", departs: "2026-12-30T09:45" },
    back: { number: "VS383", departs: "2027-01-05T18:20" },
    passengers: [chinedu, ikenna],
    payment: { status: "due", amount: 640_000, payBy: "2026-12-28T18:00" },
  },
  {
    reference: "H4XN6D",
    status: "schedule-changed",
    airline: "virgin-atlantic",
    aircraft: "Airbus A330-900",
    route: ["CDG", "MAD"],
    minutes: [130],
    out: {
      number: "VS519",
      departs: "2026-12-31T09:45",
      seats: ["14A", "14B"],
    },
    back: {
      number: "VS520",
      departs: "2027-01-04T15:10",
      seats: ["14A", "14B"],
    },
    passengers: [chinedu, ikenna],
    payment: {
      status: "paid",
      amount: 720_000,
      account: "Basewallet",
      date: "2026-12-18T09:05",
      transactionId: "BW-TX-88374",
    },
  },
  {
    reference: "B8QL5F",
    status: "awaiting-payment",
    airline: "virgin-atlantic",
    aircraft: "Airbus A330-900",
    route: ["LOS", "CMN", "LHR"],
    minutes: [270, 190],
    stopMinutes: 190,
    out: { number: "VS414", departs: "2027-01-01T09:45" },
    back: { number: "VS415", departs: "2027-01-12T10:30" },
    passengers: [ngozi],
    payment: { status: "due", amount: 1_180_000, payBy: "2026-12-30T18:00" },
  },
  {
    reference: "T2VJ8M",
    status: "completed",
    airline: "virgin-atlantic",
    aircraft: "Airbus A330-900",
    route: ["LHR", "LOS"],
    minutes: [400],
    out: { number: "VS411", departs: "2026-12-12T22:30", seats: ["16A"] },
    passengers: [chinedu],
    payment: {
      status: "paid",
      amount: 710_000,
      account: "Basewallet",
      date: "2026-11-24T16:48",
      transactionId: "BW-TX-86120",
    },
  },
  {
    reference: "W6CD3R",
    status: "completed",
    airline: "virgin-atlantic",
    aircraft: "Airbus A330-900",
    route: ["LOS", "LHR"],
    minutes: [400],
    out: { number: "VS412", departs: "2026-12-04T10:55", seats: ["12K"] },
    passengers: [chinedu],
    payment: {
      status: "paid",
      amount: 710_000,
      account: "Basewallet",
      date: "2026-11-24T16:41",
      transactionId: "BW-TX-86119",
    },
  },
  {
    reference: "M9FG4Y",
    status: "completed",
    airline: "klm",
    aircraft: "Boeing 787-9",
    route: ["AMS", "LOS"],
    minutes: [395],
    out: {
      number: "KL587",
      departs: "2026-11-21T14:20",
      seats: ["17A", "17B"],
    },
    passengers: [ikenna, ngozi],
    payment: {
      status: "paid",
      amount: 1_240_000,
      account: "Apexpay",
      date: "2026-10-30T11:20",
      transactionId: "BW-TX-83507",
    },
  },
  {
    reference: "R5ZB7K",
    status: "completed",
    airline: "klm",
    aircraft: "Boeing 787-9",
    route: ["LOS", "AMS"],
    minutes: [395],
    out: {
      number: "KL588",
      departs: "2026-11-15T22:50",
      seats: ["18J", "18K"],
    },
    passengers: [ikenna, ngozi],
    payment: {
      status: "paid",
      amount: 1_240_000,
      account: "Apexpay",
      date: "2026-10-30T11:14",
      transactionId: "BW-TX-83506",
    },
  },
  {
    reference: "D3HS9Q",
    status: "refunded",
    airline: "lufthansa",
    aircraft: "Airbus A330-300",
    route: ["LOS", "FRA"],
    minutes: [395],
    out: { number: "LH569", departs: "2026-12-18T22:20" },
    back: { number: "LH568", departs: "2026-12-23T11:05" },
    passengers: [chinedu, ngozi],
    payment: {
      status: "refunded",
      amount: 2_720_000,
      account: "Basewallet",
      date: "2026-12-11T10:15",
      transactionId: "BW-TX-87452",
    },
  },
  {
    reference: "N7LE2X",
    status: "cancelled",
    airline: "ethiopian",
    aircraft: "Boeing 787-8",
    route: ["LOS", "ADD"],
    minutes: [295],
    out: { number: "ET900", departs: "2026-11-27T13:40" },
    back: { number: "ET901", departs: "2026-12-02T09:15" },
    passengers: [chinedu],
    payment: {
      status: "paid",
      amount: 980_000,
      account: "Basewallet",
      date: "2026-11-06T13:27",
      transactionId: "BW-TX-84290",
    },
  },
];

function buildJourney(
  { airline, stopMinutes = 0 }: SampleBooking,
  flight: SampleFlight,
  route: AirportCode[],
  minutes: number[],
): Journey {
  let { departs } = flight;
  const legs = minutes.map((flown, index): Leg => {
    const from = route[index];
    const to = route[index + 1];
    const arrives = landingTime(departs, flown, from, to);
    const leg = {
      airline,
      flightNumber: flight.number,
      from,
      fromTerminal: terminalOf(from),
      to,
      toTerminal: terminalOf(to),
      departs,
      arrives,
      minutes: flown,
    };
    departs = addMinutes(arrives, stopMinutes);
    return leg;
  });
  return { legs };
}

function buildBooking(sample: SampleBooking): Booking {
  const { route, minutes, out, back, passengers } = sample;
  const flights = back ? [out, back] : [out];
  return {
    reference: sample.reference,
    airline: sample.airline,
    aircraft: sample.aircraft,
    status: sample.status,
    journey: buildJourney(sample, out, route, minutes),
    returnJourney: back
      ? buildJourney(sample, back, route.toReversed(), minutes.toReversed())
      : null,
    cabin: "economy",
    passengers,
    seats: flights.map(({ seats }) => seats ?? passengers.map(() => null)),
    payment: sample.payment,
    email: TICKET_EMAIL,
    gate: sample.gate ?? null,
    boards: addMinutes(out.departs, -BOARDING_MINUTES),
    cabinBagKg: 10,
    checkedBag: { count: 2, kg: 23 },
  };
}

export const sampleBookings: Booking[] = SAMPLE_BOOKINGS.map(buildBooking);
