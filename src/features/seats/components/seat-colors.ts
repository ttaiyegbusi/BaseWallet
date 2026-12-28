import type { SeatKind } from "../types";

/** Shared by the map and its key, so they always match. */
export const seatColors: Record<SeatKind, string> = {
  standard: "bg-seat-standard",
  exit: "bg-seat-exit",
  front: "bg-seat-front",
  aisle: "bg-seat-aisle",
  window: "bg-seat-window",
  rear: "bg-seat-rear",
};
