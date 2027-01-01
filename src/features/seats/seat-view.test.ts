import { describe, expect, it } from "vitest";
import { findSeat } from "./rules";
import { describeView, seatView } from "./seat-view";
import type { Flight, SeatPosition, SeatRow } from "./types";

const columns = [
  ["A", "B", "C"],
  ["D", "E", "F", "G"],
  ["H", "I", "J"],
];

function row(number: number): SeatRow {
  const position = (letter: string): SeatPosition => {
    if ("AJ".includes(letter)) return "Window";
    return "CDGH".includes(letter) ? "Aisle" : "Middle";
  };
  return {
    type: "row",
    number,
    hasExits: false,
    blocks: columns.map((letters) =>
      letters.map((letter) => ({
        id: `${number}${letter}`,
        kind: "standard",
        position: position(letter),
        available: true,
      })),
    ),
  };
}

const flight: Flight = {
  id: "flight-1",
  number: "BA 74",
  date: "Mon 28 Dec",
  from: "Lagos",
  fromCode: "LOS",
  to: "London",
  toCode: "LHR",
  columns,
  wings: [
    [6, 10],
    [12, 17],
  ],
  cabin: [
    ...[1, 2, 3, 4].map(row),
    { type: "facilities", id: "front", blocks: ["toilet", "galley", "toilet"] },
    { type: "divider", id: "front-divider" },
    ...[5, 6, 10, 11, 12, 17].map(row),
    { type: "divider", id: "rear-divider" },
    ...[18, 20].map(row),
  ],
};

const look = (seatId: string, on = flight) =>
  seatView(on, findSeat(on, seatId)!);

describe("seatView", () => {
  it("has a clear view ahead of the wing", () => {
    expect(look("5A")).toEqual({ type: "window", side: "left", wing: null });
    expect(describeView(look("5A"))).toBe("Clear view");
  });

  it("moves the wing away towards the rear", () => {
    const wings = ["6J", "10J", "11J", "17J", "18J", "20J"].map((id) => {
      const view = look(id);
      return view.type === "window" ? view.wing! : NaN;
    });
    expect(wings[0]).toBe(0);
    expect(wings).toEqual([...new Set(wings)].sort((a, b) => a - b));
    expect(describeView(look("17J"))).toBe("Over the wing");
    expect(describeView(look("18J"))).toBe("Behind the wing");
  });

  it("is clear when the wing isn't known", () => {
    expect(look("12A", { ...flight, wings: [] })).toMatchObject({ wing: null });
  });

  it("knows which side the aisle is on", () => {
    expect(look("12C")).toEqual({ type: "aisle", side: "right" });
    expect(look("12D")).toEqual({ type: "aisle", side: "left" });
    expect(look("12G")).toEqual({ type: "aisle", side: "right" });
    expect(look("12H")).toEqual({ type: "aisle", side: "left" });
  });

  it("faces a wall at the front and behind the galley, not after a gap", () => {
    expect(look("1E")).toEqual({ type: "wall" });
    expect(look("5C")).toEqual({ type: "wall" });
    expect(look("18E")).toEqual({ type: "middle" });
  });
});
