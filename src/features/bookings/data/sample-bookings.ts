import { landingTime } from "@/features/flights/journey";
import { addMinutes } from "@/features/flights/time";
import type { AirlineId, AirportCode, Leg } from "@/features/flights/types";
import type { Booking, BookingStatus } from "../types";

const BOARDING_MINUTES = 45;

interface SampleBooking {
  reference: string;
  status: BookingStatus;
  airline: AirlineId;
  flightNumber: string;
  aircraft: string;
  departs: string;
  /** Every airport in order, with the minutes flown to reach it. */
  route: [AirportCode, ...{ to: AirportCode; minutes: number }[]];
  /** Time on the ground at each stop. */
  stopMinutes?: number;
  terminal: string;
  gate?: string;
  adults?: number;
}

const SAMPLE_BOOKINGS: SampleBooking[] = [
  {
    reference: "K3RM9A",
    status: "on-time",
    airline: "virgin-atlantic",
    flightNumber: "VS414",
    aircraft: "Airbus A330-900",
    departs: "2026-12-29T09:45",
    route: ["LOS", { to: "CMN", minutes: 270 }, { to: "LHR", minutes: 190 }],
    stopMinutes: 190,
    terminal: "Terminal B",
    gate: "B7",
    adults: 2,
  },
  {
    reference: "P7TW2C",
    status: "awaiting-payment",
    airline: "virgin-atlantic",
    flightNumber: "VS382",
    aircraft: "Airbus A330-900",
    departs: "2026-12-30T09:45",
    route: ["LHR", { to: "CDG", minutes: 80 }],
    terminal: "Terminal 3",
    adults: 2,
  },
  {
    reference: "H4XN6D",
    status: "schedule-changed",
    airline: "virgin-atlantic",
    flightNumber: "VS519",
    aircraft: "Airbus A330-900",
    departs: "2026-12-31T09:45",
    route: ["CDG", { to: "MAD", minutes: 130 }],
    terminal: "Terminal 2E",
    adults: 2,
  },
  {
    reference: "B8QL5F",
    status: "awaiting-payment",
    airline: "virgin-atlantic",
    flightNumber: "VS414",
    aircraft: "Airbus A330-900",
    departs: "2027-01-01T09:45",
    route: ["LOS", { to: "CMN", minutes: 270 }, { to: "LHR", minutes: 190 }],
    stopMinutes: 190,
    terminal: "Terminal B",
  },
  {
    reference: "T2VJ8M",
    status: "completed",
    airline: "virgin-atlantic",
    flightNumber: "VS411",
    aircraft: "Airbus A330-900",
    departs: "2026-12-12T22:30",
    route: ["LHR", { to: "LOS", minutes: 400 }],
    terminal: "Terminal 3",
  },
  {
    reference: "W6CD3R",
    status: "completed",
    airline: "virgin-atlantic",
    flightNumber: "VS412",
    aircraft: "Airbus A330-900",
    departs: "2026-12-04T10:55",
    route: ["LOS", { to: "LHR", minutes: 400 }],
    terminal: "Terminal 2",
  },
  {
    reference: "M9FG4Y",
    status: "completed",
    airline: "klm",
    flightNumber: "KL587",
    aircraft: "Boeing 787-9",
    departs: "2026-11-21T14:20",
    route: ["AMS", { to: "LOS", minutes: 395 }],
    terminal: "Terminal 1",
  },
  {
    reference: "R5ZB7K",
    status: "completed",
    airline: "klm",
    flightNumber: "KL588",
    aircraft: "Boeing 787-9",
    departs: "2026-11-15T22:50",
    route: ["LOS", { to: "AMS", minutes: 395 }],
    terminal: "Terminal 2",
  },
  {
    reference: "D3HS9Q",
    status: "refunded",
    airline: "lufthansa",
    flightNumber: "LH569",
    aircraft: "Airbus A330-300",
    departs: "2026-12-18T22:20",
    route: ["LOS", { to: "FRA", minutes: 395 }],
    terminal: "Terminal 2",
  },
  {
    reference: "N7LE2X",
    status: "cancelled",
    airline: "ethiopian",
    flightNumber: "ET900",
    aircraft: "Boeing 787-8",
    departs: "2026-11-27T13:40",
    route: ["LOS", { to: "ADD", minutes: 295 }],
    terminal: "Terminal 2",
  },
];

function buildBooking(sample: SampleBooking): Booking {
  const { airline, flightNumber, terminal, stopMinutes = 0 } = sample;
  const [origin, ...hops] = sample.route;
  let from = origin;
  let { departs } = sample;
  const legs = hops.map(({ to, minutes }): Leg => {
    const arrives = landingTime(departs, minutes, from, to);
    const leg = {
      airline,
      flightNumber,
      from,
      fromTerminal: terminal,
      to,
      toTerminal: terminal,
      departs,
      arrives,
      minutes,
    };
    from = to;
    departs = addMinutes(arrives, stopMinutes);
    return leg;
  });
  return {
    reference: sample.reference,
    airline,
    aircraft: sample.aircraft,
    status: sample.status,
    journey: { legs },
    adults: sample.adults ?? 1,
    gate: sample.gate ?? null,
    boards: addMinutes(sample.departs, -BOARDING_MINUTES),
    cabinBagKg: 10,
    checkedBag: { count: 2, kg: 23 },
  };
}

export const sampleBookings: Booking[] = SAMPLE_BOOKINGS.map(buildBooking);
