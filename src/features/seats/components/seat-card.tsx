import { type RefObject, useEffect } from "react";
import { formatNaira } from "@/lib/format-naira";
import { seatFeatures } from "../format";
import { canSitIn } from "../rules";
import { seatView } from "../seat-view";
import type { Flight, Passenger, Seat } from "../types";
import { SeatView } from "./seat-view";
import { scrollIntoRoom, useBesideSeat } from "./use-beside-seat";

interface SeatCardProps {
  flight: Flight;
  seat: Seat;
  price: number;
  /** Whoever is choosing right now. */
  passenger: Passenger;
  /** Whoever in the group already has this seat. */
  owner?: Passenger;
  pillRef: RefObject<HTMLElement | null>;
  onPick: () => void;
  onRemove: () => void;
  onClose: () => void;
}

/** Opens under a tapped seat, to pick it or let it go. */
export function SeatCard({
  flight,
  seat,
  price,
  passenger,
  owner,
  pillRef,
  onPick,
  onRemove,
  onClose,
}: SeatCardProps) {
  const ref = useBesideSeat<HTMLDivElement>(pillRef);
  const [position, ...features] = seatFeatures(seat);
  const isAllowed = canSitIn(passenger, seat);
  const fee = price === 0 ? "Included in your fare" : formatNaira(price);

  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    if (ref.current) scrollIntoRoom(ref.current, pillRef.current);
  }, [ref, pillRef]);

  // A finger that scrolls the page never sends "pointerup", so the card stays.
  useEffect(() => {
    function closeFromOutside(event: PointerEvent) {
      const seatAndCard = ref.current?.parentElement;
      if (!seatAndCard?.contains(event.target as Node)) onClose();
    }
    document.addEventListener("pointerup", closeFromOutside);
    return () => document.removeEventListener("pointerup", closeFromOutside);
  }, [ref, onClose]);

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label={`Seat ${seat.id}`}
      tabIndex={-1}
      className="absolute top-full z-10 mt-2.5 w-[264px] origin-top rounded-2xl border border-line bg-white p-1 text-left text-sm shadow-[0_8px_24px_rgb(15_19_31/0.14)] transition duration-150 outline-none data-[side=top]:top-auto data-[side=top]:bottom-full data-[side=top]:mt-0 data-[side=top]:mb-2.5 data-[side=top]:origin-bottom starting:scale-95 starting:opacity-0"
    >
      <SeatView view={seatView(flight, seat)} flight={flight} />
      <div className="p-3 pt-2.5">
        <p className="font-medium">Seat {seat.id}</p>
        <p className="mt-0.5 text-xs text-muted">
          <span className="text-body">{position}</span>
          {features.map((feature) => ` • ${feature}`)}
        </p>

        {owner ? (
          <>
            <p className="mt-2.5 flex justify-between gap-2 font-medium">
              <span className="truncate">{owner.fullName}</span>
              <span className="shrink-0">
                {price === 0 ? "Included" : formatNaira(price)}
              </span>
            </p>
            <button
              type="button"
              onClick={onRemove}
              className="mt-2.5 h-9 w-full rounded-full border border-danger-line text-[13px] font-medium text-danger-text transition-colors hover:bg-danger-soft"
            >
              Remove seat
            </button>
          </>
        ) : (
          <>
            <p className="mt-2.5 font-medium">{fee}</p>
            {!isAllowed && (
              <p className="mt-1 text-xs text-danger-text">
                Exit rows are for adults only.
              </p>
            )}
            <button
              type="button"
              disabled={!isAllowed}
              onClick={onPick}
              className="mt-2.5 h-9 w-full truncate rounded-full bg-brand px-3 text-[13px] font-medium text-white transition-colors hover:bg-brand-text disabled:bg-[#a1a7af]"
            >
              Pick for {passenger.firstName}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
