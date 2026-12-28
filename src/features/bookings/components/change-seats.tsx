"use client";

import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { stepRowButton } from "@/components/booking-header";
import { PageHeader } from "@/components/page-header";
import { SeatPicker } from "@/features/seats/components/seat-picker";
import type { SeatBooking } from "@/features/seats/types";
import { bookingHref, isUpcoming } from "../bookings";
import type { Booking } from "../types";
import { useBookingChanges } from "../use-booking-changes";
import { PASSENGERS_ID } from "./trip-details";

interface ChangeSeatsProps {
  booking: Booking;
  seatBooking: SeatBooking;
}

/** Choosing seats on a flight that is already booked. */
export function ChangeSeats({ booking, seatBooking }: ChangeSeatsProps) {
  const href = bookingHref(booking);
  // It may have been cancelled a moment ago.
  const current = useBookingChanges(booking).booking;
  if (!isUpcoming(current)) redirect(href);

  return (
    <SeatPicker
      booking={seatBooking}
      savedSeats={booking.seats}
      after={{
        href,
        label: "Back to booking",
        seatsHref: `${href}#${PASSENGERS_ID}`,
        feeNote: "What you still need to pay is on your booking page.",
      }}
      header={() => (
        <PageHeader
          title="Select seats"
          description="Pick a traveller, then tap a seat. Choose seats for each flight."
        >
          <div className="mx-auto mt-5 flex max-w-[1083px] px-2">
            <Link href={href} className={stepRowButton}>
              <ChevronLeft aria-hidden="true" className="size-4" />
              Back to your booking
            </Link>
          </div>
        </PageHeader>
      )}
    />
  );
}
