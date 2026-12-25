import { formatNaira, groupSummary } from "../format";
import { countSeated, totalFee } from "../rules";
import type { SeatState } from "../seat-reducer";
import type { SeatBooking } from "../types";

interface SeatsSummaryProps {
  booking: SeatBooking;
  state: SeatState;
  onReview: () => void;
}

export function SeatsSummary({ booking, state, onReview }: SeatsSummaryProps) {
  const groupSize = booking.passengers.length;
  const isFinished = state.phase === "finished";

  return (
    <section className="flex flex-col gap-2.5 rounded-[20px] bg-white px-5 py-4.5 text-[15px]">
      <div className="flex items-baseline justify-between">
        <h2 className="text-[17px] font-bold">Seats</h2>
        <span className="text-[13px] text-muted">
          {groupSummary(booking.passengers)}
        </span>
      </div>
      <dl className="flex flex-col gap-2.5">
        <div className="flex justify-between">
          <dt className="text-body">This flight</dt>
          <dd className="font-bold">
            {countSeated(state.seats[state.flightIndex])} of {groupSize}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-body">
            {booking.flights.length === 2 ? "Both flights" : "All flights"}
          </dt>
          <dd className="font-bold">
            {countSeated(state.seats.flat())} of{" "}
            {groupSize * booking.flights.length}
          </dd>
        </div>
        <div className="flex items-baseline justify-between">
          <dt className="text-body">Seat fee</dt>
          <dd className="text-xl font-bold">
            {formatNaira(totalFee(booking, state.seats))}
          </dd>
        </div>
      </dl>
      <button
        type="button"
        disabled={!isFinished}
        onClick={onReview}
        className="mt-1.5 min-h-13 rounded-full bg-brand text-base font-bold text-white disabled:bg-line disabled:text-faint"
      >
        Review seats
      </button>
      {/* Turn this into a link when the passenger details page exists. */}
      <button
        type="button"
        disabled
        title="The passenger details page isn't built yet"
        className="min-h-13 rounded-full border border-line-strong bg-white font-semibold text-faint"
      >
        Back to passenger details
      </button>
    </section>
  );
}
