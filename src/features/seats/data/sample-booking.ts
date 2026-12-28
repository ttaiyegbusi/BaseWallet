import { firstLeg, lastLeg } from "@/features/flights/journey";
import { departDateOf } from "@/features/flights/search";
import { AIRPORTS } from "@/features/flights/places";
import { formatDate } from "@/features/flights/time";
import type { Journey, Offer } from "@/features/flights/types";
import { travellersFor } from "@/features/travellers/group";
import { toPassenger } from "@/features/travellers/format";
import type {
  CabinItem,
  Flight,
  Passenger,
  SeatBooking,
  SeatKind,
  SeatPosition,
  SeatRow,
} from "../types";

const COLUMNS = [
  ["A", "B", "C"],
  ["D", "E", "F", "G"],
  ["H", "I", "J"],
];
const LAST_FRONT_ROW = 4;
const EXIT_ROWS = [5, 11];
const FIRST_REAR_ROW = 18;

/** Letters of the seats already sold, by row. */
type SoldSeats = Record<number, string>;

const soldOutbound: SoldSeats = {
  1: "BEFI",
  2: "BEFI",
  3: "BEFI",
  4: "BEFI",
  6: "BEFI",
  7: "BEFI",
  8: "BEFI",
  9: "BEFI",
};

const soldReturn: SoldSeats = {
  1: "ABEFI",
  2: "DEFG",
  3: "BHIJ",
  4: "BEF",
  6: "EFI",
  7: "ABC",
  8: "BEF",
  9: "HIJ",
  13: "EF",
  15: "BI",
  17: "DEFG",
  19: "EF",
};

function kindOf(row: number, position: SeatPosition): SeatKind {
  if (EXIT_ROWS.includes(row)) return "exit";
  if (row <= LAST_FRONT_ROW) return "front";
  if (row >= FIRST_REAR_ROW) return "rear";
  if (position === "Aisle") return "aisle";
  return position === "Window" ? "window" : "standard";
}

function positionOf(letter: string): SeatPosition {
  const all = COLUMNS.flat();
  if (letter === all[0] || letter === all.at(-1)) return "Window";
  const isBesideAisle = COLUMNS.some(
    (block) => letter === block[0] || letter === block.at(-1),
  );
  return isBesideAisle ? "Aisle" : "Middle";
}

function buildRows(from: number, to: number, sold: SoldSeats): SeatRow[] {
  return Array.from({ length: to - from + 1 }, (_, index) => {
    const number = from + index;
    return {
      type: "row",
      number,
      blocks: COLUMNS.map((letters) =>
        letters.map((letter) => {
          const position = positionOf(letter);
          return {
            id: `${number}${letter}`,
            kind: kindOf(number, position),
            position,
            available: !sold[number]?.includes(letter),
          };
        }),
      ),
      hasExits: EXIT_ROWS.includes(number),
    };
  });
}

function buildFacilities(id: string): CabinItem {
  return { type: "facilities", id, blocks: ["toilet", "galley", "toilet"] };
}

/** Four groups of rows, with toilets and galleys between them. */
function buildCabin(sold: SoldSeats): CabinItem[] {
  return [
    ...buildRows(1, LAST_FRONT_ROW, sold),
    buildFacilities("front"),
    { type: "divider", id: "front-divider" },
    ...buildRows(5, 10, sold),
    { type: "divider", id: "middle-divider" },
    buildFacilities("middle"),
    ...buildRows(11, FIRST_REAR_ROW - 1, sold),
    { type: "divider", id: "rear-divider" },
    ...buildRows(FIRST_REAR_ROW, 20, sold),
    buildFacilities("rear"),
  ];
}

/** The flight number shown is the longest plane in that direction. */
function buildFlight(id: string, journey: Journey, sold: SoldSeats): Flight {
  const start = firstLeg(journey);
  const end = lastLeg(journey);
  const longest = journey.legs.reduce((a, b) =>
    b.minutes > a.minutes ? b : a,
  );
  return {
    id,
    number: longest.flightNumber,
    date: formatDate(start.departs),
    from: AIRPORTS[start.from].city,
    fromCode: start.from,
    to: AIRPORTS[end.to].city,
    toCode: end.to,
    columns: COLUMNS,
    cabin: buildCabin(sold),
    wings: [
      [6, 10],
      [12, 17],
    ],
  };
}

/** Every second flight has different seats sold. */
export function buildSampleSeats(
  reference: string,
  journeys: Journey[],
  passengers: Passenger[],
): SeatBooking {
  return {
    reference,
    prices: {
      standard: 0,
      exit: 15_000,
      front: 15_000,
      aisle: 15_000,
      window: 15_000,
      rear: 15_000,
    },
    flights: journeys.map((journey, index) =>
      buildFlight(
        `flight-${index + 1}`,
        journey,
        index % 2 === 0 ? soldOutbound : soldReturn,
      ),
    ),
    passengers,
  };
}

export function buildSampleBooking(offer: Offer): SeatBooking {
  const departDate = departDateOf(offer.search);
  return buildSampleSeats(
    offer.reference,
    offer.journeys,
    travellersFor(offer.search.group).map((traveller, index) =>
      toPassenger(traveller, index, departDate),
    ),
  );
}
