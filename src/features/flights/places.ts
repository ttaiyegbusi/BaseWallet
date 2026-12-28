import type { AirlineId, AirportCode } from "./types";

interface Airport {
  city: string;
  name: string;
  /** As it reads in "UK entry rules". */
  country: string;
  /** Set when the city has more than one airport. */
  shortName?: string;
  /** More words that find it, for countries shortened above. */
  alsoFoundBy?: string;
  timeZone: string;
  /** Latitude and longitude. */
  position: [number, number];
}

export const AIRPORTS: Record<AirportCode, Airport> = {
  LOS: {
    city: "Lagos",
    country: "Nigeria",
    name: "Murtala Muhammed International Airport",
    timeZone: "Africa/Lagos",
    position: [6.58, 3.32],
  },
  ABV: {
    city: "Abuja",
    country: "Nigeria",
    name: "Nnamdi Azikiwe International Airport",
    timeZone: "Africa/Lagos",
    position: [9.01, 7.26],
  },
  PHC: {
    city: "Port Harcourt",
    country: "Nigeria",
    name: "Port Harcourt International Airport",
    timeZone: "Africa/Lagos",
    position: [5.02, 6.95],
  },
  KAN: {
    city: "Kano",
    country: "Nigeria",
    name: "Mallam Aminu Kano International Airport",
    timeZone: "Africa/Lagos",
    position: [12.05, 8.52],
  },
  ACC: {
    city: "Accra",
    country: "Ghana",
    name: "Kotoka International Airport",
    timeZone: "Africa/Accra",
    position: [5.61, -0.17],
  },
  NBO: {
    city: "Nairobi",
    country: "Kenya",
    name: "Jomo Kenyatta International Airport",
    timeZone: "Africa/Nairobi",
    position: [-1.32, 36.93],
  },
  ADD: {
    city: "Addis Ababa",
    country: "Ethiopia",
    name: "Bole International Airport",
    timeZone: "Africa/Addis_Ababa",
    position: [8.98, 38.8],
  },
  CMN: {
    city: "Casablanca",
    country: "Morocco",
    name: "Mohammed V International Airport",
    timeZone: "Africa/Casablanca",
    position: [33.37, -7.59],
  },
  RAK: {
    city: "Marrakech",
    country: "Morocco",
    name: "Marrakesh Menara Airport",
    timeZone: "Africa/Casablanca",
    position: [31.61, -8.04],
  },
  CAI: {
    city: "Cairo",
    country: "Egypt",
    name: "Cairo International Airport",
    timeZone: "Africa/Cairo",
    position: [30.12, 31.41],
  },
  JNB: {
    city: "Johannesburg",
    country: "South Africa",
    name: "O. R. Tambo International Airport",
    timeZone: "Africa/Johannesburg",
    position: [-26.14, 28.25],
  },
  CPT: {
    city: "Cape Town",
    country: "South Africa",
    name: "Cape Town International Airport",
    timeZone: "Africa/Johannesburg",
    position: [-33.97, 18.6],
  },
  ZNZ: {
    city: "Zanzibar",
    country: "Tanzania",
    name: "Abeid Amani Karume International Airport",
    timeZone: "Africa/Dar_es_Salaam",
    position: [-6.22, 39.22],
  },
  LHR: {
    city: "London",
    country: "UK",
    name: "London Heathrow Airport",
    shortName: "London Heathrow",
    alsoFoundBy: "United Kingdom England",
    timeZone: "Europe/London",
    position: [51.47, -0.45],
  },
  MAN: {
    city: "Manchester",
    country: "UK",
    name: "Manchester Airport",
    alsoFoundBy: "United Kingdom England",
    timeZone: "Europe/London",
    position: [53.35, -2.28],
  },
  CDG: {
    city: "Paris",
    country: "France",
    name: "Charles de Gaulle Airport",
    timeZone: "Europe/Paris",
    position: [49.01, 2.55],
  },
  AMS: {
    city: "Amsterdam",
    country: "Netherlands",
    name: "Schiphol Airport",
    timeZone: "Europe/Amsterdam",
    position: [52.31, 4.76],
  },
  FRA: {
    city: "Frankfurt",
    country: "Germany",
    name: "Frankfurt Airport",
    timeZone: "Europe/Berlin",
    position: [50.04, 8.56],
  },
  MAD: {
    city: "Madrid",
    country: "Spain",
    name: "Barajas Airport",
    timeZone: "Europe/Madrid",
    position: [40.47, -3.56],
  },
  IST: {
    city: "Istanbul",
    country: "Turkey",
    name: "Istanbul Airport",
    timeZone: "Europe/Istanbul",
    position: [41.28, 28.75],
  },
  DXB: {
    city: "Dubai",
    country: "UAE",
    name: "Dubai International Airport",
    alsoFoundBy: "United Arab Emirates",
    timeZone: "Asia/Dubai",
    position: [25.25, 55.36],
  },
  DOH: {
    city: "Doha",
    country: "Qatar",
    name: "Hamad International Airport",
    timeZone: "Asia/Qatar",
    position: [25.27, 51.61],
  },
  JFK: {
    city: "New York",
    country: "US",
    name: "John F. Kennedy International Airport",
    alsoFoundBy: "United States America USA",
    timeZone: "America/New_York",
    position: [40.64, -73.78],
  },
  IAH: {
    city: "Houston",
    country: "US",
    name: "George Bush Intercontinental Airport",
    alsoFoundBy: "United States America USA",
    timeZone: "America/Chicago",
    position: [29.98, -95.34],
  },
  YYZ: {
    city: "Toronto",
    country: "Canada",
    name: "Toronto Pearson International Airport",
    timeZone: "America/Toronto",
    position: [43.68, -79.63],
  },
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
