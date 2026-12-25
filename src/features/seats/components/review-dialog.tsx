import { useEffect, useRef, useState } from "react";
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
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [showPaymentNote, setShowPaymentNote] = useState(false);
  const total = totalFee(booking, seats);
  const close = () => dialogRef.current?.close();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="review-title"
      onClose={onClose}
      className="m-auto w-[540px] max-w-[calc(100vw-24px)] rounded-3xl bg-white text-ink shadow-[0_24px_60px_rgb(0_0_0/0.25)] backdrop:bg-[rgb(15_30_50/0.45)]"
    >
      <div className="flex items-center justify-between px-6 pt-5 pb-1.5">
        <h2 id="review-title" className="text-xl font-bold">
          Review seats
        </h2>
        <button
          type="button"
          aria-label="Close"
          onClick={close}
          className="size-9 rounded-full bg-well"
        >
          ✕
        </button>
      </div>
      <div className="flex flex-col gap-3 px-6 pt-2">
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
        <strong className="text-[22px]">{formatNaira(total)}</strong>
      </div>
      {total > 0 && (
        <p className="px-6 pb-1.5 text-[13px] text-muted">
          You&apos;ll pay securely with Paystack. Card, bank transfer and USSD
          accepted.
        </p>
      )}
      <p
        role="status"
        className="px-6 text-[13px] font-semibold text-danger-text"
      >
        {showPaymentNote &&
          "Checkout isn't connected yet. Your seats haven't been booked or charged."}
      </p>
      <div className="mt-2.5 flex gap-2.5 border-t border-line px-6 pt-3.5 pb-5.5">
        <button
          type="button"
          onClick={close}
          className="min-h-12.5 rounded-full border border-line-strong bg-white px-6.5 text-[15px] font-semibold"
        >
          Back
        </button>
        {/* Placeholder: start the Paystack checkout from a server route here. */}
        <button
          type="button"
          onClick={() => setShowPaymentNote(true)}
          className="min-h-12.5 flex-1 rounded-full bg-brand font-bold text-white"
        >
          {total > 0 ? `Pay ${formatNaira(total)}` : "Confirm seats"}
        </button>
      </div>
    </dialog>
  );
}
