"use client";

import { Columns } from "@/components/columns";
import { useBookingDraft } from "@/features/booking/draft-provider";
import type { SeatBooking } from "@/features/seats/types";
import { isUpcoming, newSeatFee } from "../bookings";
import { refundFor } from "../changes";
import type { Booking, BookingFees } from "../types";
import { useBookingChanges } from "../use-booking-changes";
import { BeforeYouFly } from "./before-you-fly";
import { ManageBooking } from "./manage-booking";
import { PaymentSummary } from "./payment-summary";
import { TicketDetails } from "./ticket-details";
import { TripDetails } from "./trip-details";

interface BookingDetailsProps {
  booking: Booking;
  /** Has the price of every seat. */
  seatBooking: SeatBooking;
  fees: BookingFees;
}

export function BookingDetails({
  booking: savedBooking,
  seatBooking,
  fees,
}: BookingDetailsProps) {
  const { booking, changes } = useBookingChanges(savedBooking);
  // Seats picked a moment ago on the seat page win over the ones held before.
  const { draft } = useBookingDraft();
  const seats = draft.seats[booking.reference] ?? booking.seats;

  return (
    <Columns
      aside={
        <>
          <ManageBooking
            booking={booking}
            seats={seats}
            fees={fees}
            refund={refundFor(booking, fees, seatBooking, changes.bagFee)}
          />
          <PaymentSummary
            booking={booking}
            seatFee={newSeatFee(seatBooking, booking.seats, seats)}
            changes={changes}
          />
          <TicketDetails booking={booking} extraBags={changes.extraBags} />
          {isUpcoming(booking) && <BeforeYouFly journey={booking.journey} />}
        </>
      }
    >
      <TripDetails booking={booking} seats={seats} changes={changes} />
    </Columns>
  );
}
