import type { Flight, Seat } from "./types";

type Side = "left" | "right";

/** What someone sees from their seat. */
export type SeatView =
  | {
      type: "window";
      side: Side;
      /**
       * How far back they are from the front of the wing: 0 sits beside the
       * front of it and 1 is well behind. Null is ahead of it, with a clear view.
       */
      wing: number | null;
    }
  /** Facing a cabin wall, with no seat in front. */
  | { type: "wall" }
  /** `side` is where the aisle is. */
  | { type: "aisle"; side: Side }
  | { type: "middle" };

/** The last row beside the wing is this far along. The rest is for the rear. */
const WING_END = 0.75;
/** Rows behind the wing until it stops moving further away. */
const ROWS_BEHIND = 4;

function wingFrom(flight: Flight, row: number): number | null {
  if (flight.wings.length === 0) return null;
  const first = Math.min(...flight.wings.map(([start]) => start));
  const last = Math.max(...flight.wings.map(([, end]) => end));
  if (row < first) return null;
  if (row > last) {
    const behind = Math.min((row - last) / ROWS_BEHIND, 1);
    return WING_END + behind * (1 - WING_END);
  }
  return ((row - first) / Math.max(last - first, 1)) * WING_END;
}

export function seatView(flight: Flight, seat: Seat): SeatView {
  const row = parseInt(seat.id, 10);
  const letter = seat.id.slice(String(row).length);

  if (seat.position === "Window") {
    const side = letter === flight.columns[0][0] ? "left" : "right";
    return { type: "window", side, wing: wingFrom(flight, row) };
  }

  const index = flight.cabin.findIndex(
    (item) => item.type === "row" && item.number === row,
  );
  const ahead = flight.cabin
    .slice(0, index)
    .findLast((item) => item.type !== "divider");
  if (ahead?.type !== "row") return { type: "wall" };

  if (seat.position === "Middle") return { type: "middle" };
  const startsBlock = flight.columns.some((letters) => letters[0] === letter);
  return { type: "aisle", side: startsBlock ? "left" : "right" };
}

export function describeView(view: SeatView): string {
  switch (view.type) {
    case "window":
      if (view.wing === null) return "Clear view";
      return view.wing > WING_END ? "Behind the wing" : "Over the wing";
    case "wall":
      return "No seat in front";
    case "aisle":
      return `Aisle on your ${view.side}`;
    case "middle":
      return "Between two seats";
  }
}
