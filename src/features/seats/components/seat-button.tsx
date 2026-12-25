import { X } from "lucide-react";
import { type RefObject, useRef } from "react";
import { formatSeatFee, kindDescription } from "../format";
import type { Passenger, Seat, SeatKind } from "../types";
import { SeatCard } from "./seat-card";
import { SeatLabel } from "./seat-label";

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
  isOpen: boolean;
  showLabel: boolean;
  /** The floating pill, which the card and label must stay clear of. */
  pillRef: RefObject<HTMLElement | null>;
  onHover: (seatId: string | null) => void;
  onToggle: () => void;
  onClose: () => void;
  onPick: () => void;
  onRemove: () => void;
}

export function SeatButton({
  seat,
  price,
  passenger,
  owner,
  isOpen,
  showLabel,
  pillRef,
  onHover,
  onToggle,
  onClose,
  onPick,
  onRemove,
}: SeatButtonProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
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

  let look = `${seatColors[seat.kind]} border-seat-line hover:border-brand`;
  if (owner || isOpen) look = "border-brand bg-brand text-white";
  if (owner?.id === passenger.id) look += " ring-3 ring-brand-line";

  /** The card is about to go, so the keyboard carries on from its seat. */
  function focusSeat() {
    buttonRef.current?.focus({ preventScroll: true });
  }

  return (
    <div
      className="relative"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !isOpen) return;
        focusSeat();
        onClose();
      }}
      onBlur={(event) => {
        const goingTo = event.relatedTarget;
        if (isOpen && goingTo && !event.currentTarget.contains(goingTo)) {
          onClose();
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-pressed={owner !== undefined}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-label={
          owner
            ? `Seat ${seat.id}, ${owner.fullName}`
            : `Seat ${seat.id}, ${seat.position}, ${kindDescription[seat.kind]}, ${formatSeatFee(price)}`
        }
        onClick={onToggle}
        onMouseEnter={() => onHover(seat.id)}
        onMouseLeave={() => onHover(null)}
        onFocus={(event) => {
          if (event.currentTarget.matches(":focus-visible")) onHover(seat.id);
        }}
        onBlur={() => onHover(null)}
        className={`${base} ${look}`}
      >
        {owner?.initials}
      </button>
      {showLabel && !owner && <SeatLabel seat={seat} pillRef={pillRef} />}
      {isOpen && (
        <SeatCard
          seat={seat}
          price={price}
          passenger={passenger}
          owner={owner}
          pillRef={pillRef}
          onClose={onClose}
          onPick={() => {
            focusSeat();
            onPick();
          }}
          onRemove={() => {
            focusSeat();
            onRemove();
          }}
        />
      )}
    </div>
  );
}
