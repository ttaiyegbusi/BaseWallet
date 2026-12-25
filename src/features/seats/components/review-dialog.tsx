import { useState } from "react";
import { Modal } from "@/components/modal";
import { formatNaira } from "../format";
import { totalFee, type FlightSeats } from "../rules";
import type { SeatBooking } from "../types";
import { FlightSeatList } from "./flight-seat-list";

interface ReviewDialogProps {
  booking: SeatBooking;
  seats: FlightSeats[];
  onClose: () => void;
}

export function ReviewDialog({ booking, seats, onClose }: ReviewDialogProps) {
  const [showPaymentNote, setShowPaymentNote] = useState(false);
  const total = totalFee(booking, seats);

  return (
    <Modal title="Review seats" onClose={onClose}>
      <div className="mx-6 mt-2 flex flex-col gap-1 rounded-2xl bg-panel p-1">
        {booking.flights.map((flight, index) => (
          <FlightSeatList
            key={flight.id}
            booking={booking}
            flightIndex={index}
            seats={seats[index]}
          />
        ))}
      </div>
      <div className="flex items-baseline justify-between px-6 py-3.5">
        <span className="text-body">Seat fee</span>
        <strong className="text-xl font-semibold">{formatNaira(total)}</strong>
      </div>
      {total > 0 && (
        <p className="px-6 pb-1.5 text-[13px] text-body">
          You&apos;ll pay securely with Paystack. Card, bank transfer and USSD
          accepted.
        </p>
      )}
      <p
        role="status"
        className="px-6 text-[13px] font-medium text-danger-text"
      >
        {showPaymentNote &&
          "Checkout isn't connected yet. Your seats haven't been booked or charged."}
      </p>
      <div className="mt-2.5 flex gap-2.5 border-t border-line px-6 pt-3.5 pb-5.5">
        <button
          type="button"
          onClick={onClose}
          className="min-h-12.5 rounded-full border border-line-strong bg-white px-6.5 text-sm font-medium"
        >
          Back
        </button>
        {/* Placeholder: start the Paystack checkout from a server route here. */}
        <button
          type="button"
          onClick={() => setShowPaymentNote(true)}
          className="min-h-12.5 flex-1 rounded-full bg-brand font-medium text-white"
        >
          {total > 0 ? `Pay ${formatNaira(total)}` : "Confirm seats"}
        </button>
      </div>
    </Modal>
  );
}
