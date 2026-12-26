import type { AirlineId, AirportCode } from "./types";

interface Airport {
  city: string;
  name: string;
  /** Set when the city has more than one airport. */
  shortName?: string;
  /** Hours ahead of UTC in winter, when these trips are flown. */
  utcOffset: number;
}

export const AIRPORTS: Record<AirportCode, Airport> = {
  LOS: {
    city: "Lagos",
    name: "Murtala Muhammed International Airport",
    utcOffset: 1,
  },
  LHR: {
    city: "London",
    name: "London Heathrow Airport",
    shortName: "London Heathrow",
    utcOffset: 0,
  },
  CMN: {
    city: "Casablanca",
    name: "Mohammed V International Airport",
    utcOffset: 1,
  },
  CDG: { city: "Paris", name: "Charles de Gaulle Airport", utcOffset: 1 },
  AMS: { city: "Amsterdam", name: "Schiphol Airport", utcOffset: 1 },
  FRA: { city: "Frankfurt", name: "Frankfurt Airport", utcOffset: 1 },
  ADD: {
    city: "Addis Ababa",
    name: "Bole International Airport",
    utcOffset: 3,
  },
  MAD: { city: "Madrid", name: "Barajas Airport", utcOffset: 1 },
};

export const AIRLINE_NAMES: Record<AirlineId, string> = {
  "air-france": "Air France",
  southwest: "Southwest Airlines",
  klm: "KLM",
  united: "United Airlines",
  lufthansa: "Lufthansa",
  american: "American Airlines",
  "virgin-atlantic": "Virgin Atlantic",
  ethiopian: "Ethiopian Airlines",
  "air-peace": "Air Peace",
  "royal-air-maroc": "Royal Air Maroc",
  "british-airways": "British Airways",
};
