"use client";

import { useMemo } from "react";
import { BackToSearch, BookingHeader } from "@/components/booking-header";
import { useBookingDraft } from "@/features/booking/draft-provider";
import { toPassenger } from "@/features/travellers/format";
import type { SeatBooking } from "../types";
import { REVIEW_SEATS_ID } from "@/features/booking/components/review-booking";
import { SeatPicker } from "./seat-picker";
import { SkipSeats } from "./skip-seats";

interface BookingSeatsProps {
  booking: SeatBooking;
  /** Used to work out how old each child is. */
  departDate: string;
}

/** Choosing seats as a step of a new booking. */
export function BookingSeats({
  booking: savedBooking,
  departDate,
}: BookingSeatsProps) {
  const { travellers } = useBookingDraft().draft;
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
  const reviewHref = `/booking/${booking.reference}/review`;

  return (
    <SeatPicker
      booking={booking}
      after={{
        href: reviewHref,
        label: "Review and Pay",
        seatsHref: `${reviewHref}#${REVIEW_SEATS_ID}`,
        feeNote: "You'll pay for your seats together with your flights.",
      }}
      header={(chosenCount, clearSeats) => (
        <BookingHeader
          title="Select seats"
          description="Pick a passenger, then tap a seat. Choose seats for each flight."
          currentStep="Select Seat"
          bookingReference={booking.reference}
          before={<BackToSearch />}
          after={
            <SkipSeats
              href={reviewHref}
              chosenCount={chosenCount}
              onSkip={clearSeats}
            />
          }
        />
      )}
    />
  );
}
