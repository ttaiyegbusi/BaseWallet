"use client";

import { useMemo, useReducer, useState } from "react";
import { ChevronLeft } from "lucide-react";
import { BookingHeader, stepRowButton } from "@/components/booking-header";
import { countSeated } from "../rules";
import { createInitialState, createSeatReducer } from "../seat-reducer";
import type { SeatBooking } from "../types";
import { PassengerList } from "./passenger-list";
import { ReviewDialog } from "./review-dialog";
import { SeatKeyMap } from "./seat-key-map";
import { SeatMap } from "./seat-map";
import { SeatPill } from "./seat-pill";
import { SkipSeats } from "./skip-seats";
import { SeatsSummary } from "./seats-summary";
import { toneOf } from "./tone";

export function SeatPicker({ booking }: { booking: SeatBooking }) {
  const reducer = useMemo(() => createSeatReducer(booking), [booking]);
  const [state, dispatch] = useReducer(reducer, booking, createInitialState);
  const [reviewOpen, setReviewOpen] = useState(false);
  const openReview = () => setReviewOpen(true);

  return (
    <div data-tone={toneOf(state.flightIndex)}>
      <BookingHeader
        title="Select seats"
        description="Pick a passenger, then tap a seat. Choose seats for each flight."
        currentStep="Select Seat"
        before={
          // Turn this into a link when the search page exists.
          <button
            type="button"
            disabled
            title="The search page isn't built yet"
            className={stepRowButton}
          >
            <ChevronLeft aria-hidden="true" className="size-4" />
            Back to search
          </button>
        }
        after={
          <SkipSeats
            href={`/booking/${booking.reference}/review`}
            chosenCount={
              countSeated(state.seats.flat()) + (state.pendingSeat ? 1 : 0)
            }
          />
        }
      />

      <main className="relative mx-auto mt-5 flex max-w-[985px] flex-col items-center gap-6 px-2 pb-64 lg:flex-row lg:items-start lg:justify-between lg:pb-40">
        <SeatMap booking={booking} state={state} dispatch={dispatch} />
        <aside className="flex w-full max-w-[585px] flex-col gap-2 lg:w-[359px]">
          <SeatKeyMap prices={booking.prices} />
          <PassengerList booking={booking} state={state} dispatch={dispatch} />
          <SeatsSummary booking={booking} state={state} onReview={openReview} />
        </aside>
      </main>

      <SeatPill
        booking={booking}
        state={state}
        dispatch={dispatch}
        onReview={openReview}
      />
      {reviewOpen && (
        <ReviewDialog
          booking={booking}
          seats={state.seats}
          onClose={() => setReviewOpen(false)}
        />
      )}
    </div>
  );
}
