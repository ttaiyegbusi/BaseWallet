"use client";

import { Columns } from "@/components/columns";
import { useBookingDraft } from "@/features/booking/draft-provider";
import type { SeatBooking } from "@/features/seats/types";
import { isUpcoming, newSeatFee } from "../bookings";
import type { Booking } from "../types";
import { BeforeYouFly } from "./before-you-fly";
import { ManageBooking } from "./manage-booking";
import { PaymentSummary } from "./payment-summary";
import { TicketDetails } from "./ticket-details";
import { TripDetails } from "./trip-details";

interface BookingDetailsProps {
  booking: Booking;
  /** Has the price of every seat. */
  seatBooking: SeatBooking;
}

export function BookingDetails({ booking, seatBooking }: BookingDetailsProps) {
  // Seats picked a moment ago on the seat page win over the ones held before.
  const { draft } = useBookingDraft();
  const seats = draft.seats[booking.reference] ?? booking.seats;

  return (
    <Columns
      aside={
        <>
          <ManageBooking booking={booking} seats={seats} />
          <PaymentSummary
            booking={booking}
            seatFee={newSeatFee(seatBooking, booking.seats, seats)}
          />
          <TicketDetails booking={booking} />
          {isUpcoming(booking) && <BeforeYouFly journey={booking.journey} />}
        </>
      }
    >
      <TripDetails booking={booking} seats={seats} />
    </Columns>
  );
}
