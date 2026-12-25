import type { Offer } from "@/features/flights/types";

export interface PriceLine {
  name: string;
  /** Per traveller. */
  each: number;
  total: number;
}

/** Everyone pays the same fare, because everyone gets a seat of their own. */
export function priceLines(offer: Offer, travellerCount: number): PriceLine[] {
  return [
    { name: "Base fare", each: offer.baseFare },
    { name: "Taxes and fees", each: offer.taxes },
    { name: "Flexible ticket", each: offer.flexibleTicket },
  ].map((line) => ({ ...line, total: line.each * travellerCount }));
}

export function tripTotal(
  offer: Offer,
  travellerCount: number,
  seatFee = 0,
): number {
  return priceLines(offer, travellerCount).reduce(
    (total, line) => total + line.total,
    seatFee,
  );
}
