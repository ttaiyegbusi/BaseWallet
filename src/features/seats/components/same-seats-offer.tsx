import { routeName } from "../format";
import { copyableSeats, countSeated } from "../rules";
import { sameSeatsTarget, type SeatState } from "../seat-reducer";
import type { SeatBooking } from "../types";
import { toneOf } from "./tone";

interface SameSeatsOfferProps {
  booking: SeatBooking;
  state: SeatState;
  onAccept: () => void;
}

export function SameSeatsOffer({
  booking,
  state,
  onAccept,
}: SameSeatsOfferProps) {
  const target = sameSeatsTarget(state);
  if (target === -1) return null;

  const free = countSeated(
    copyableSeats(booking, state.seats[target - 1], target),
  );
  if (free === 0) return null;
  const groupSize = booking.passengers.length;

  return (
    <div
      data-tone={toneOf(target)}
      className="flex items-center gap-3 rounded-[22px] border border-accent-line bg-accent-soft py-1.5 pr-1.5 pl-4 text-sm text-accent-text shadow-[0_8px_24px_rgb(20_39_63/0.12)]"
    >
      <span>
        Same seats as {routeName(booking.flights[target - 1])}?
        {free < groupSize && ` ${free} of ${groupSize} are free.`}
      </span>
      <button
        type="button"
        onClick={onAccept}
        className="min-h-8.5 shrink-0 rounded-full bg-accent px-3.5 text-[13px] font-medium text-white"
      >
        Use same seats
      </button>
    </div>
  );
}
