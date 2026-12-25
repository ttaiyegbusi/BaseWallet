import { X } from "lucide-react";
import { formatSeatFee, kindDescription } from "../format";
import type { SeatBooking, SeatKind } from "../types";
import { Panel } from "@/components/panel";

const KINDS: { kind: SeatKind; color: string }[] = [
  { kind: "standard", color: "bg-seat-line" },
  { kind: "comfort", color: "bg-seat-comfort" },
  { kind: "exit", color: "bg-seat-exit" },
];

export function SeatKeyMap({ prices }: { prices: SeatBooking["prices"] }) {
  return (
    <Panel title="Seat Key Map">
      <ul className="rounded-[14px] bg-white px-3 py-[7px] text-body">
        {KINDS.map(({ kind, color }) => (
          <li key={kind} className="flex h-[30px] items-center gap-2">
            <span
              aria-hidden="true"
              className={`size-5 rounded-[5px] ${color}`}
            />
            <span className="flex-1">{kindDescription[kind]}</span>
            <span className="text-xs font-medium text-ink">
              {formatSeatFee(prices[kind])}
            </span>
          </li>
        ))}
        <li className="flex h-[30px] items-center gap-2">
          <span aria-hidden="true" className="size-5 rounded-[5px] bg-brand" />
          Your Group Selected
        </li>
        <li className="flex h-[30px] items-center gap-2">
          <span
            aria-hidden="true"
            className="flex size-5 items-center justify-center rounded-[5px] bg-seat-taken text-muted"
          >
            <X className="size-3" />
          </span>
          Unavailable
        </li>
      </ul>
    </Panel>
  );
}
