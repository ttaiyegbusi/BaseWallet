import { routeName } from "../format";
import { copyableSeats, countSeated } from "../rules";
import { canUseSameSeats, type SeatState } from "../seat-reducer";
import type { SeatBooking } from "../types";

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
  if (!canUseSameSeats(state)) return null;

  const target = state.flightIndex;
  const free = countSeated(
    copyableSeats(booking, state.seats[target - 1], target),
  );
  if (free === 0) return null;
  const groupSize = booking.passengers.length;

  return (
    <div className="flex items-center gap-3 rounded-[22px] border border-brand-line bg-brand-faint py-1.5 pr-1.5 pl-4 text-sm text-brand-text shadow-[0_8px_24px_rgb(20_39_63/0.12)]">
      <span>
        Same seats as {routeName(booking.flights[target - 1])}?
        {free < groupSize && ` ${free} of ${groupSize} are free.`}
      </span>
      <button
        type="button"
        onClick={onAccept}
        className="min-h-8.5 shrink-0 rounded-full bg-brand px-3.5 text-[13px] font-medium text-white"
      >
        Use same seats
      </button>
    </div>
  );
}
