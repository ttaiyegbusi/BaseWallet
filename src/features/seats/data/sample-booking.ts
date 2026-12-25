import type {
  CabinItem,
  Flight,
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

const flights: Flight[] = [
  {
    id: "outbound",
    number: "AT554",
    date: "Mon 28 Dec",
    from: "Lagos",
    fromCode: "LOS",
    to: "London",
    toCode: "LHR",
    columns: COLUMNS,
    cabin: buildCabin(soldOutbound),
    wingRows: [6, 14],
  },
  {
    id: "return",
    number: "AT801",
    date: "Sun 10 Jan",
    from: "London",
    fromCode: "LHR",
    to: "Lagos",
    toCode: "LOS",
    columns: COLUMNS,
    cabin: buildCabin(soldReturn),
    wingRows: [6, 14],
  },
];

export const sampleBooking: SeatBooking = {
  reference: "K3RM9A",
  prices: { standard: 0, comfort: 15_000, exit: 25_000 },
  flights,
  passengers: [
    {
      id: "p1",
      firstName: "Chinedu",
      fullName: "Chinedu Holy Obi",
      initials: "CH",
      type: "adult",
    },
    {
      id: "p2",
      firstName: "Sarah",
      fullName: "Sarah Holy Obi",
      initials: "SH",
      type: "adult",
    },
    {
      id: "p3",
      firstName: "John",
      fullName: "John Holy Obi",
      initials: "JH",
      type: "adult",
    },
    {
      id: "p4",
      firstName: "Ada",
      fullName: "Ada Holy Obi",
      initials: "AH",
      type: "adult",
    },
    {
      id: "p5",
      firstName: "Tobi",
      fullName: "Tobi Holy Obi",
      initials: "TH",
      type: "child",
      age: 9,
    },
    {
      id: "p6",
      firstName: "Zara",
      fullName: "Zara Holy Obi",
      initials: "ZH",
      type: "child",
      age: 6,
    },
  ],
};
