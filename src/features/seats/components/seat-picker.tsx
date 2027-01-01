"use client";

import {
  type ReactNode,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import { useBookingDraft } from "@/features/booking/draft-provider";
import { countSeated, type FlightSeats } from "../rules";
import { createInitialState, createSeatReducer } from "../seat-reducer";
import type { SeatBooking } from "../types";
import { PassengerList } from "./passenger-list";
import { ReviewDialog } from "./review-dialog";
import { SeatKeyMap } from "./seat-key-map";
import { SeatMap } from "./seat-map";
import { SeatPill } from "./seat-pill";
import { type AfterSeats, SeatsConfirmed } from "./seats-confirmed";
import { SeatsSummary } from "./seats-summary";

interface SeatPickerProps {
  booking: SeatBooking;
  /** Seats held before this visit. */
  savedSeats?: FlightSeats[];
  after: AfterSeats;
  /** The top of the page. */
  header: (chosenCount: number, clearSeats: () => void) => ReactNode;
}

export function SeatPicker({
  booking,
  savedSeats,
  after,
  header,
}: SeatPickerProps) {
  const { draft, updateDraft } = useBookingDraft();
  const { reference } = booking;
  const reducer = useMemo(() => createSeatReducer(booking), [booking]);
  const [state, dispatch] = useReducer(reducer, booking, () =>
    createInitialState(booking, draft.seats[reference] ?? savedSeats),
  );
  const { seats } = state;

  // Keep the seats for the next page, and for coming back to this one.
  useEffect(() => {
    updateDraft((current) => ({
      seats: { ...current.seats, [reference]: seats },
    }));
  }, [updateDraft, reference, seats]);

  const pillRef = useRef<HTMLDivElement>(null);
  const [openDialog, setOpenDialog] = useState<"review" | "confirmed" | null>(
    null,
  );
  const openReview = () => setOpenDialog("review");
  const closeDialog = () => setOpenDialog(null);

  return (
    <div>
      {header(countSeated(seats.flat()), () => dispatch({ type: "clear" }))}

      <main
        data-step="main"
        className="relative mx-auto mt-5 flex max-w-[1083px] flex-col items-center gap-6 px-2 pb-64 lg:flex-row lg:items-start lg:justify-between lg:pb-40"
      >
        <SeatMap
          booking={booking}
          state={state}
          dispatch={dispatch}
          pillRef={pillRef}
        />
        <aside className="flex w-full max-w-[686px] flex-col gap-2 lg:w-[359px]">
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
      {openDialog === "review" && (
        <ReviewDialog
          booking={booking}
          seats={state.seats}
          feeNote={after.feeNote}
          onConfirm={() => setOpenDialog("confirmed")}
          onClose={closeDialog}
        />
      )}
      {openDialog === "confirmed" && (
        <SeatsConfirmed booking={booking} after={after} onClose={closeDialog} />
      )}
    </div>
  );
}
