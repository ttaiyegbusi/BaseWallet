import { firstLeg, lastLeg } from "@/features/flights/journey";
import { AIRPORTS } from "@/features/flights/places";
import { formatDate } from "@/features/flights/time";
import type { Offer } from "@/features/flights/types";
import type { Passenger } from "@/features/seats/types";
import { toIsoDate } from "@/features/travellers/birth-date";
import type { Traveller } from "@/features/travellers/types";
import { hashText } from "./passes";

const LINE_LENGTH = 36;

/** What is printed in the passport that the boarding passes come from. */
export interface Passport {
  surname: string;
  givenNames: string;
  /** Made up, as the site never asks for the real one. */
  number: string;
  /** Only what the traveller filled in. */
  details: { name: string; value: string }[];
  /** The two lines of letters at the bottom. */
  codeLines: [string, string];
  stamp: { from: string; to: string; date: string; flight: string };
}

/** Capital letters without accents, with < for everything else. */
const toCode = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "<");

const toLine = (text: string) =>
  text.slice(0, LINE_LENGTH).padEnd(LINE_LENGTH, "<");

/** For example "12 MAR 2027". */
const stampDate = (local: string) =>
  `${formatDate(local).replace(/^\w+ /, "")} ${local.slice(0, 4)}`.toUpperCase();

/** The passport of one traveller, stamped for the trip. */
export function buildPassport(
  offer: Offer,
  passenger: Passenger,
  traveller: Pick<Traveller, "nationality" | "birthDate" | "gender">,
): Passport {
  const birth = toIsoDate(traveller.birthDate);
  const names = passenger.fullName.split(/\s+/);
  const surname = names.length > 1 ? names[names.length - 1] : "";
  const givenNames = names.slice(0, surname ? -1 : undefined).join(" ");
  const digits = hashText(offer.reference + passenger.id) % 10_000_000;
  const number = `BW${String(digits).padStart(7, "0")}`;
  const start = firstLeg(offer.journeys[0]);
  // A return trip is stamped for the place it goes to.
  const isReturn =
    offer.journeys.length > 1 &&
    lastLeg(offer.journeys[offer.journeys.length - 1]).to === start.from;
  const end = lastLeg(offer.journeys[isReturn ? 0 : offer.journeys.length - 1]);
  return {
    surname,
    givenNames,
    number,
    details: [
      { name: "Nationality", value: traveller.nationality },
      {
        name: "Date of birth",
        value: birth ? stampDate(`${birth}T00:00`) : "",
      },
      { name: "Sex", value: traveller.gender },
    ].filter(({ value }) => value !== ""),
    codeLines: [
      toLine(
        `P<${toCode(surname || givenNames)}<<${surname ? toCode(givenNames) : ""}`,
      ),
      toLine(`${number}<SAMPLE<${toCode(stampDate(start.departs))}`),
    ],
    stamp: {
      from: AIRPORTS[start.from].city,
      to: AIRPORTS[end.to].city,
      date: stampDate(start.departs),
      flight: start.flightNumber,
    },
  };
}
