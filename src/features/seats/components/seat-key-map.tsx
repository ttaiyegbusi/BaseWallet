import { X } from "lucide-react";
import type { ReactNode } from "react";
import { Panel } from "@/components/panel";
import { formatSeatFee } from "../format";
import type { SeatBooking, SeatKind } from "../types";
import { GalleyIcon, ToiletIcon } from "./cabin";
import { seatColors } from "./seat-colors";

const KINDS: { kind: SeatKind; name: string }[] = [
  { kind: "standard", name: "Standard" },
  { kind: "exit", name: "Emergency Exit, more leg room" },
  { kind: "front", name: "Front of Aircraft" },
  { kind: "aisle", name: "Aisle Seats" },
  { kind: "window", name: "Window Seats" },
  { kind: "rear", name: "Rear of Aircraft seats" },
];

function KeyRow({
  sample,
  note,
  children,
}: {
  /** The colour or icon being explained. */
  sample: ReactNode;
  note?: string;
  children: ReactNode;
}) {
  return (
    <li className="flex h-7 items-center gap-2">
      <span
        aria-hidden="true"
        className="flex size-5 shrink-0 items-center justify-center text-muted"
      >
        {sample}
      </span>
      <span className="flex-1">{children}</span>
      {note && <span className="text-xs font-medium text-ink">{note}</span>}
    </li>
  );
}

function Swatch({ color, children }: { color: string; children?: ReactNode }) {
  return (
    <span
      className={`flex size-full items-center justify-center rounded-[5px] ${color}`}
    >
      {children}
    </span>
  );
}

export function SeatKeyMap({ prices }: { prices: SeatBooking["prices"] }) {
  return (
    <Panel title="Seat Map Key">
      <ul className="rounded-[14px] bg-white px-3 py-[7px] text-body">
        {KINDS.map(({ kind, name }) => (
          <KeyRow
            key={kind}
            // A standard seat is too pale to see at this size.
            sample={
              <Swatch
                color={kind === "standard" ? "bg-seat-line" : seatColors[kind]}
              />
            }
            note={formatSeatFee(prices[kind])}
          >
            {name}
          </KeyRow>
        ))}
        <KeyRow sample={<Swatch color="bg-brand" />}>Selected</KeyRow>
        <KeyRow
          sample={
            <Swatch color="bg-seat-taken">
              <X className="size-3" />
            </Swatch>
          }
        >
          Unavailable
        </KeyRow>
        <KeyRow sample={<ToiletIcon className="size-[18px]" />}>Toilet</KeyRow>
        <KeyRow sample={<GalleyIcon className="size-[18px]" />}>Galley</KeyRow>
      </ul>
    </Panel>
  );
}
