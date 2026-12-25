import { formatSeatFee, kindDescription } from "../format";
import type { SeatBooking, SeatKind } from "../types";
import { seatColors } from "./seat-button";

const KINDS: SeatKind[] = ["standard", "comfort", "exit"];

export function Legend({ prices }: { prices: SeatBooking["prices"] }) {
  const items = [
    ...KINDS.map((kind) => ({
      name: kindDescription[kind],
      price: formatSeatFee(prices[kind]),
      color: seatColors[kind],
      mark: "",
    })),
    {
      name: "Your group",
      price: "",
      color: "border-accent bg-accent",
      mark: "",
    },
    {
      name: "Unavailable",
      price: "",
      color: "border-seat-taken bg-seat-taken text-faint",
      mark: "✕",
    },
  ];

  return (
    <section className="rounded-[20px] bg-white px-5 py-4.5">
      <h2 className="mb-3 text-[17px] font-bold">Legend</h2>
      <ul>
        {items.map((item) => (
          <li
            key={item.name}
            className="flex items-center gap-3 py-[7px] text-[15px]"
          >
            <span
              aria-hidden="true"
              className={`flex size-6 items-center justify-center rounded-[7px] border-2 text-[11px] ${item.color}`}
            >
              {item.mark}
            </span>
            <span className="flex-1">{item.name}</span>
            <span className="font-semibold">{item.price}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
