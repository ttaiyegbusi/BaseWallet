"use client";

import { useMemo } from "react";
import { BackToSearch, BookingHeader } from "@/components/booking-header";
import { StepArrival } from "@/features/booking/steps/step-move";
import { useTravellers } from "@/features/booking/use-travellers";
import { departDateOf } from "@/features/flights/search";
import type { FlightSearch } from "@/features/flights/types";
import { toPassenger } from "@/features/travellers/format";
import type { SeatBooking } from "../types";
import { REVIEW_SEATS_ID } from "@/features/booking/components/review-booking";
import { SeatPicker } from "./seat-picker";
import { SkipSeats } from "./skip-seats";

interface BookingSeatsProps {
  booking: SeatBooking;
  search: FlightSearch;
}

/** Choosing seats as a step of a new booking. */
export function BookingSeats({
  booking: savedBooking,
  search,
}: BookingSeatsProps) {
  const travellers = useTravellers(search);
  // Used to work out how old each child is.
  const departDate = departDateOf(search);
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
    <>
      <StepArrival />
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
            description="Pick a traveller, then tap a seat. Choose seats for each flight."
            currentStep="Select Seat"
            isWide
            bookingReference={booking.reference}
            before={<BackToSearch bookingReference={booking.reference} />}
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
    </>
  );
}
