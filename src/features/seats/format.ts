import { formatNaira } from "@/lib/format-naira";
import { typeName } from "@/features/travellers/format";
import type { Flight, Passenger, SeatBooking, SeatKind } from "./types";

export const kindName: Record<SeatKind, string> = {
  standard: "Standard",
  comfort: "Comfort",
  exit: "Exit row",
};

export const kindDescription: Record<SeatKind, string> = {
  standard: "Standard",
  comfort: "Comfort, more leg room",
  exit: "Exit row",
};

/** What a seat of this kind offers, for the card on the map. */
export const kindFeatures: Record<SeatKind, string[]> = {
  standard: ["Standard"],
  comfort: ["Extra leg room"],
  exit: ["Extra leg room", "Exit row"],
};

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
