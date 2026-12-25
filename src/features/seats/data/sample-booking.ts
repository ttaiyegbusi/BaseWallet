import type { Flight, Seat, SeatBooking, SeatKind, SeatRow } from "../types";

const ROW_COUNT = 20;
const EXIT_ROW = 10;
const LAST_COMFORT_ROW = 4;
const COLUMNS = ["A", "B", "C", "D", "E", "F"] as const;
const POSITIONS = [
  "Window",
  "Middle",
  "Aisle",
  "Aisle",
  "Middle",
  "Window",
] as const;

/** Kept free on both flights so the sample family can sit together. */
const ALWAYS_FREE = new Set(["4C", "4D", "5A", "5B", "6A", "6B"]);

function kindOfRow(row: number): SeatKind {
  if (row === EXIT_ROW) return "exit";
  return row <= LAST_COMFORT_ROW ? "comfort" : "standard";
}

/** A fixed pattern, so the same seats are taken on every load. */
function isTaken(row: number, column: number, flightIndex: number): boolean {
  if (row === EXIT_ROW || ALWAYS_FREE.has(`${row}${COLUMNS[column]}`)) {
    return false;
  }
  const isWindow = column === 0 || column === COLUMNS.length - 1;
  return (
    (row * 7 + column * 5 + flightIndex * 3) % 9 < 3 || (row <= 2 && !isWindow)
  );
}

function buildRows(flightIndex: number): SeatRow[] {
  return Array.from({ length: ROW_COUNT }, (_, index) => {
    const number = index + 1;
    const seats: Seat[] = COLUMNS.map((letter, column) => ({
      id: `${number}${letter}`,
      kind: kindOfRow(number),
      position: POSITIONS[column],
      available: !isTaken(number, column, flightIndex),
    }));
    return {
      number,
      isExitRow: number === EXIT_ROW,
      left: seats.slice(0, 3),
      right: seats.slice(3),
    };
  });
}

const flights: Flight[] = [
  {
    id: "outbound",
    number: "AT554",
    date: "Mon 28 Dec",
    from: "Lagos",
    to: "London",
    rows: buildRows(0),
  },
  {
    id: "return",
    number: "AT801",
    date: "Sun 10 Jan",
    from: "London",
    to: "Lagos",
    rows: buildRows(1),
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
      initials: "SA",
      type: "adult",
    },
    {
      id: "p3",
      firstName: "John",
      fullName: "John Holy Obi",
      initials: "JO",
      type: "adult",
    },
    {
      id: "p4",
      firstName: "Ada",
      fullName: "Ada Holy Obi",
      initials: "AD",
      type: "adult",
    },
    {
      id: "p5",
      firstName: "Tobi",
      fullName: "Tobi Holy Obi",
      initials: "TO",
      type: "child",
      age: 9,
    },
    {
      id: "p6",
      firstName: "Zara",
      fullName: "Zara Holy Obi",
      initials: "ZA",
      type: "child",
      age: 6,
    },
  ],
};
