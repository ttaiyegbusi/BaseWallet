import type { Flight, Passenger, SeatKind } from "./types";

const nairaFormat = new Intl.NumberFormat("en-NG");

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

export function formatNaira(amount: number): string {
  return `₦${nairaFormat.format(amount)}`;
}

export function formatSeatFee(amount: number): string {
  return amount === 0 ? "Included" : formatNaira(amount);
}

export function routeName(flight: Flight): string {
  return `${flight.from} to ${flight.to}`;
}

export function routeArrow(flight: Flight): string {
  return `${flight.from} → ${flight.to}`;
}

export function routeCodes(flight: Flight): string {
  return `${flight.fromCode} - ${flight.toCode}`;
}

export function passengerType(passenger: Passenger): string {
  if (passenger.type === "adult") return "Adult";
  return passenger.age === undefined ? "Child" : `Child, ${passenger.age}`;
}

function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

export function groupSummary(passengers: Passenger[]): string {
  const adults = passengers.filter((p) => p.type === "adult").length;
  const children = passengers.length - adults;
  return [
    adults > 0 && plural(adults, "Adult", "Adults"),
    children > 0 && plural(children, "Child", "Children"),
  ]
    .filter(Boolean)
    .join(", ");
}
