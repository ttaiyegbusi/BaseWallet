"use client";

import { useMemo, useReducer, useState } from "react";
import { createInitialState, createSeatReducer } from "../seat-reducer";
import type { SeatBooking } from "../types";
import { Legend } from "./legend";
import { PassengerList } from "./passenger-list";
import { ReviewDialog } from "./review-dialog";
import { SeatMap } from "./seat-map";
import { SeatPill } from "./seat-pill";
import { SeatsSummary } from "./seats-summary";
import { toneOf } from "./tone";

export function SeatPicker({ booking }: { booking: SeatBooking }) {
  const reducer = useMemo(() => createSeatReducer(booking), [booking]);
  const [state, dispatch] = useReducer(reducer, booking, createInitialState);
  const [reviewOpen, setReviewOpen] = useState(false);
  const openReview = () => setReviewOpen(true);

  return (
    <div data-tone={toneOf(state.flightIndex)}>
      <div className="rounded-t-[40px] bg-linear-to-b from-[#b4d6fb] via-[#ddebfd] via-70% to-canvas px-5 pt-10 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight md:text-[44px]">
          Select seats
        </h1>
        <p className="mt-2.5 text-[17px] text-body">
          Pick a passenger, then tap a seat. Choose seats for each flight.
        </p>
      </div>

      <main className="mx-auto mt-7 flex max-w-[1040px] flex-col items-center gap-6 px-3 pb-64 lg:flex-row lg:items-start lg:px-0 lg:pb-40">
        <SeatMap booking={booking} state={state} dispatch={dispatch} />
        <aside className="flex w-full max-w-[620px] flex-col gap-4 lg:w-[396px]">
          <Legend prices={booking.prices} />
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
