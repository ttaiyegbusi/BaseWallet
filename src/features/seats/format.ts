import { formatNaira } from "@/lib/format-naira";
import { typeName } from "@/features/travellers/format";
import type { Flight, Passenger, Seat, SeatBooking, SeatKind } from "./types";

export const kindName: Record<SeatKind, string> = {
  standard: "Standard",
  exit: "Exit row",
  front: "Front of aircraft",
  aisle: "Aisle",
  window: "Window",
  rear: "Rear of aircraft",
};

/** What to say about a seat: where it is, then anything special about it. */
export function seatFeatures({ position, kind }: Seat): string[] {
  if (kind === "exit") return [position, "Extra leg room", kindName.exit];
  // Aisle and window seats are named after their position.
  return [...new Set([position, kindName[kind]])];
}

export function formatSeatFee(amount: number): string {
  return amount === 0 ? "Included" : formatNaira(amount);
}

export function routeName(flight: Flight): string {
  return `${flight.from} to ${flight.to}`;
}

export function routeCodes(flight: Flight): string {
  return `${flight.fromCode} - ${flight.toCode}`;
}

export function passengerType({ type, age }: Passenger): string {
  return age === undefined ? typeName(type) : `${typeName(type)}, ${age}`;
}

/** "All 3 passengers have seats on both flights" */
export function everyoneSeated({
  passengers,
  flights,
}: Pick<SeatBooking, "passengers" | "flights">): string {
  const where =
    flights.length === 1
      ? "this flight"
      : flights.length === 2
        ? "both flights"
        : `all ${flights.length} flights`;
  if (passengers.length === 1) {
    return `${passengers[0].fullName} has a seat on ${where}`;
  }
  const who = passengers.length === 2 ? "Both" : `All ${passengers.length}`;
  return `${who} passengers have seats on ${where}`;
}
