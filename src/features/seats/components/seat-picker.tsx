"use client";

import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import { BackToSearch, BookingHeader } from "@/components/booking-header";
import { useBookingDraft } from "@/features/booking/draft-provider";
import { toPassenger } from "@/features/travellers/format";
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

interface SeatPickerProps {
  booking: SeatBooking;
  /** Used to work out how old each child is. */
  departDate: string;
}

export function SeatPicker({
  booking: savedBooking,
  departDate,
}: SeatPickerProps) {
  const { draft, updateDraft } = useBookingDraft();
  const { travellers } = draft;
  // Show the names typed on the passenger page.
  const booking = useMemo(
    () => ({
      ...savedBooking,
      passengers: travellers.map((traveller, index) =>
        toPassenger(traveller, index, departDate),
      ),
    }),
    [savedBooking, travellers, departDate],
  );
  const { reference } = booking;
  const reducer = useMemo(() => createSeatReducer(booking), [booking]);
  const [state, dispatch] = useReducer(reducer, booking, () =>
    createInitialState(booking, draft.seats[reference]),
  );
  const { seats } = state;

  // Keep the seats for the next step, and for coming back to this one.
  useEffect(() => {
    updateDraft((current) => ({
      seats: { ...current.seats, [reference]: seats },
    }));
  }, [updateDraft, reference, seats]);

  const pillRef = useRef<HTMLDivElement>(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const openReview = () => setReviewOpen(true);

  return (
    <div>
      <BookingHeader
        title="Select seats"
        description="Pick a passenger, then tap a seat. Choose seats for each flight."
        currentStep="Select Seat"
        bookingReference={reference}
        before={<BackToSearch />}
        after={
          <SkipSeats
            href={`/booking/${booking.reference}/review`}
            chosenCount={countSeated(seats.flat())}
            onSkip={() => dispatch({ type: "clear" })}
          />
        }
      />

      <main className="relative mx-auto mt-5 flex max-w-[985px] flex-col items-center gap-6 px-2 pb-64 lg:flex-row lg:items-start lg:justify-between lg:pb-40">
        <SeatMap
          booking={booking}
          state={state}
          dispatch={dispatch}
          pillRef={pillRef}
        />
        <aside className="flex w-full max-w-[585px] flex-col gap-2 lg:w-[359px]">
          <SeatKeyMap prices={booking.prices} />
          <PassengerList booking={booking} state={state} dispatch={dispatch} />
          <SeatsSummary booking={booking} state={state} onReview={openReview} />
        </aside>
      </main>

      <SeatPill
        ref={pillRef}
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
