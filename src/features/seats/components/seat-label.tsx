import type { RefObject } from "react";
import { kindName } from "../format";
import type { Seat } from "../types";
import { useBesideSeat } from "./use-beside-seat";

interface SeatLabelProps {
  seat: Seat;
  pillRef: RefObject<HTMLElement | null>;
}

/** Names the seat under the mouse. The seat's own label has it for everyone. */
export function SeatLabel({ seat, pillRef }: SeatLabelProps) {
  const ref = useBesideSeat<HTMLDivElement>(pillRef, 5);
  const arrow =
    "absolute left-1/2 z-10 size-2.5 -translate-x-1/2 rotate-45 border-line-strong bg-white";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 max-sm:hidden"
    >
      <div
        ref={ref}
        className="peer absolute top-full mt-2 rounded-lg border border-line-strong bg-white px-2.5 py-1 text-[13px] whitespace-nowrap shadow-[0_4px_12px_rgb(15_19_31/0.1)] data-[side=top]:top-auto data-[side=top]:bottom-full data-[side=top]:mt-0 data-[side=top]:mb-2"
      >
        {seat.id} · {seat.position} · {kindName[seat.kind]}
      </div>
      <span
        className={`${arrow} top-full mt-1 border-t border-l peer-data-[side=top]:hidden`}
      />
      <span
        className={`${arrow} bottom-full mb-1 hidden border-r border-b peer-data-[side=top]:block`}
      />
    </div>
  );
}
