import { firstLeg, lastLeg } from "@/features/flights/journey";
import { AIRPORTS } from "@/features/flights/places";
import { formatDate } from "@/features/flights/time";
import type { Journey, Offer } from "@/features/flights/types";
import { sampleTravellers } from "@/features/travellers/data/sample-travellers";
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

// Airlines skip the letter I, because it looks like a 1.
const COLUMNS = [
  ["A", "B", "C"],
  ["D", "E", "F", "G"],
  ["H", "J", "K"],
];
const LAST_COMFORT_ROW = 7;
/** The first row behind the middle doors. */
const EXIT_ROW = 11;

/** Letters of the seats already sold, by row. */
type SoldSeats = Record<number, string>;

const soldOutbound: SoldSeats = {
  1: "BCDEFGJK",
  2: "ABCDEFGHJK",
  3: "ACDEFGHJK",
  7: "B",
  8: "CDEFGHJK",
  13: "AB",
  14: "CDEFGHJK",
  15: "AB",
  16: "CDEFGHJK",
};

const soldReturn: SoldSeats = {
  1: "ABCDEFGHJ",
  2: "BCDEFGHJK",
  3: "DEFG",
  5: "HJK",
  7: "ABC",
  8: "DEFG",
  11: "JK",
  12: "CDEFG",
  13: "HJK",
  15: "ABC",
  17: "DEFG",
  18: "HJK",
  20: "AB",
};

function kindOfRow(row: number): SeatKind {
  if (row === EXIT_ROW) return "exit";
  return row <= LAST_COMFORT_ROW ? "comfort" : "standard";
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
        letters.map((letter) => ({
          id: `${number}${letter}`,
          kind: kindOfRow(number),
          position: positionOf(letter),
          available: !sold[number]?.includes(letter),
        })),
      ),
    };
  });
}

/** Three pairs of doors, with toilets and galleys beside them. */
function buildCabin(sold: SoldSeats): CabinItem[] {
  return [
    {
      type: "facilities",
      id: "front",
      blocks: ["toilet", "galley", "toilet"],
      hasExitDoors: true,
    },
    ...buildRows(1, 3, sold),
    { type: "divider", id: "front-divider" },
    ...buildRows(4, 8, sold),
    {
      type: "facilities",
      id: "middle",
      blocks: ["toilet", "galley", "toilet"],
      hasExitDoors: true,
    },
    ...buildRows(EXIT_ROW, 20, sold),
    {
      type: "facilities",
      id: "rear",
      blocks: ["galley", "toilet", "galley"],
      hasExitDoors: true,
    },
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
    wingRows: [6, 14],
  };
}

/** The first journey is the way out and the second, if any, the way back. */
export function buildSampleSeats(
  reference: string,
  journeys: Journey[],
  passengers: Passenger[],
): SeatBooking {
  return {
    reference,
    prices: { standard: 0, comfort: 15_000, exit: 25_000 },
    flights: journeys.map((journey, index) =>
      index === 0
        ? buildFlight("outbound", journey, soldOutbound)
        : buildFlight("return", journey, soldReturn),
    ),
    passengers,
  };
}

export function buildSampleBooking(offer: Offer): SeatBooking {
  const departDate = firstLeg(offer.outbound).departs.slice(0, 10);
  return buildSampleSeats(
    offer.reference,
    [offer.outbound, offer.inbound],
    sampleTravellers.map((traveller, index) =>
      toPassenger(traveller, index, departDate),
    ),
  );
}
