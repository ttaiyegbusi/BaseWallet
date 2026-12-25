import Link from "next/link";
import { Modal } from "@/components/modal";
import { formatNaira } from "@/lib/format-naira";
import { totalFee, type FlightSeats } from "../rules";
import type { SeatBooking } from "../types";
import { FlightSeatList } from "./flight-seat-list";

interface ReviewDialogProps {
  booking: SeatBooking;
  seats: FlightSeats[];
  onClose: () => void;
}

export function ReviewDialog({ booking, seats, onClose }: ReviewDialogProps) {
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
          You&apos;ll pay for your seats together with your flights.
        </p>
      )}
      <div className="mt-2.5 flex gap-2.5 border-t border-line px-6 pt-3.5 pb-5.5">
        <button
          type="button"
          onClick={onClose}
          className="min-h-12.5 rounded-full border border-line-strong bg-white px-6.5 text-sm font-medium"
        >
          Back
        </button>
        <Link
          href={`/booking/${booking.reference}/review`}
          onClick={onClose}
          className="flex min-h-12.5 flex-1 items-center justify-center rounded-full bg-brand font-medium text-white"
        >
          Continue to Review and Pay
        </Link>
      </div>
    </Modal>
  );
}
