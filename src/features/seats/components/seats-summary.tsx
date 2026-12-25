import { groupSummary } from "@/features/travellers/format";
import { formatNaira } from "@/lib/format-naira";
import { countSeated, totalFee } from "../rules";
import { isEveryFlightComplete, type SeatState } from "../seat-reducer";
import type { SeatBooking } from "../types";
import { Panel } from "@/components/panel";

interface SeatsSummaryProps {
  booking: SeatBooking;
  state: SeatState;
  onReview: () => void;
}

export function SeatsSummary({ booking, state, onReview }: SeatsSummaryProps) {
  const seatCount = booking.passengers.length * booking.flights.length;

  return (
    <Panel title="Seats" note={groupSummary(booking.passengers)}>
      <dl className="rounded-[14px] bg-white px-3 py-[7px]">
        <div className="flex h-[30px] items-center justify-between">
          <dt className="text-body">Seats chosen</dt>
          <dd className="font-medium">
            {countSeated(state.seats.flat())} of {seatCount}
          </dd>
        </div>
        <div className="flex h-[30px] items-center justify-between">
          <dt className="text-body">Seat fee</dt>
          <dd className="font-medium">
            {formatNaira(totalFee(booking, state.seats))}
          </dd>
        </div>
      </dl>
      <div className="mt-[3px] rounded-[14px] bg-white p-3">
        <button
          type="button"
          disabled={!isEveryFlightComplete(state)}
          onClick={onReview}
          className="h-11 w-full rounded-full bg-brand font-medium text-white disabled:bg-line disabled:text-muted"
        >
          Review seats
        </button>
      </div>
    </Panel>
  );
}
