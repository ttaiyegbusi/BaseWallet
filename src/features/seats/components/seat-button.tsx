import { X } from "lucide-react";
import { formatNaira, formatSeatFee, kindDescription } from "../format";
import { canSitIn } from "../rules";
import type { Passenger, Seat, SeatKind } from "../types";

const seatColors: Record<SeatKind, string> = {
  standard: "bg-seat-standard",
  comfort: "bg-seat-comfort",
  exit: "bg-seat-exit",
};

interface SeatButtonProps {
  seat: Seat;
  price: number;
  /** Whoever is choosing right now. */
  passenger: Passenger;
  /** Whoever in the group already has this seat. */
  owner?: Passenger;
  isPending: boolean;
  showTooltip: boolean;
  onHover: (seatId: string | null) => void;
  onTap: () => void;
}

export function SeatButton({
  seat,
  price,
  passenger,
  owner,
  isPending,
  showTooltip,
  onHover,
  onTap,
}: SeatButtonProps) {
  const base =
    "flex size-(--seat) items-center justify-center rounded-[10px] border text-xs font-semibold transition-colors";

  if (!owner && !seat.available) {
    return (
      <button
        type="button"
        disabled
        aria-label={`Seat ${seat.id}, unavailable`}
        className={`${base} border-seat-line bg-seat-taken text-muted`}
      >
        <X aria-hidden="true" className="size-4" />
      </button>
    );
  }

  if (owner) {
    const isCurrent = owner.id === passenger.id;
    return (
      <button
        type="button"
        aria-pressed="true"
        aria-label={`Seat ${seat.id}, ${owner.fullName}`}
        onClick={onTap}
        className={`${base} border-accent bg-accent text-white ${isCurrent ? "ring-3 ring-accent-line" : ""}`}
      >
        {owner.initials}
      </button>
    );
  }

  const isAllowed = canSitIn(passenger, seat);
  let look = `${seatColors[seat.kind]} border-seat-line hover:border-ink`;
  if (isPending) {
    look = isAllowed
      ? "border-accent bg-white text-accent-text ring-3 ring-accent-line"
      : "border-danger bg-danger-soft text-danger-text ring-3 ring-danger-line";
  }

  return (
    <div className="relative">
      <button
        type="button"
        aria-pressed={isPending}
        aria-label={`Seat ${seat.id}, ${seat.position}, ${kindDescription[seat.kind]}, ${formatSeatFee(price)}`}
        onClick={onTap}
        onMouseEnter={() => onHover(seat.id)}
        onMouseLeave={() => onHover(null)}
        onFocus={() => onHover(seat.id)}
        onBlur={() => onHover(null)}
        className={`${base} ${look}`}
      >
        {isPending && passenger.initials}
      </button>
      {showTooltip && !isPending && (
        <div
          role="tooltip"
          className="pointer-events-none absolute bottom-12 left-1/2 z-10 hidden w-[200px] -translate-x-1/2 rounded-xl bg-ink px-3 py-2.5 text-left text-[13px] leading-snug text-white sm:block"
        >
          <div className="font-semibold">
            {seat.id} · {seat.position}
          </div>
          <div className="text-[#c9d6e6]">{kindDescription[seat.kind]}</div>
          <div className="mt-0.5 font-semibold">
            {price === 0 ? "Included in your fare" : formatNaira(price)}
          </div>
          <div className="mt-1 text-xs text-[#9fc4f5]">
            {isAllowed
              ? `Click to choose for ${passenger.firstName}`
              : `Not available for ${passenger.firstName}`}
          </div>
        </div>
      )}
    </div>
  );
}
