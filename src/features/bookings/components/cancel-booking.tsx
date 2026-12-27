import { TriangleAlert } from "lucide-react";
import { useState } from "react";
import {
  ActionModal,
  modalPrimaryButton,
  modalSecondaryButton,
} from "@/components/modal";
import { Panel, panelCard } from "@/components/panel";
import { formatNaira } from "@/lib/format-naira";
import { bookingJourneys } from "../bookings";
import type { Refund } from "../changes";
import type { Booking } from "../types";
import { useBookingChanges } from "../use-booking-changes";
import { ActionDone } from "./action-done";

/** "both flights for all 3 passengers" */
function whatIsCancelled(booking: Booking): string {
  const flights =
    bookingJourneys(booking).length === 1 ? "the flight" : "both flights";
  const count = booking.passengers.length;
  if (count === 1) return `${flights} for ${booking.passengers[0].fullName}`;
  return `${flights} for ${count === 2 ? "both" : `all ${count}`} passengers`;
}

function RefundSummary({ refund }: { refund: Refund }) {
  const fees = [
    { name: "Airline cancellation fee", amount: refund.cancellationFee },
    { name: "Seat fees, non refundable", amount: refund.seatFee },
    { name: "Bag fees, non refundable", amount: refund.bagFee },
  ].filter(({ amount }) => amount > 0);
  const row = "flex justify-between gap-3 py-1.5";

  return (
    <div className="mt-3">
      <Panel title="Payment Summary">
        <dl className={`${panelCard} px-3 py-1.5`}>
          <div className={row}>
            <dt className="text-body">You paid</dt>
            <dd className="font-medium">{formatNaira(refund.paid)}</dd>
          </div>
          {fees.map(({ name, amount }) => (
            <div key={name} className={row}>
              <dt className="text-body">{name}</dt>
              <dd className="font-medium">-{formatNaira(amount)}</dd>
            </div>
          ))}
          <div className={`${row} mt-1.5 border-t border-line pt-3`}>
            <dt className="text-body">Your refund</dt>
            <dd className="font-medium">{formatNaira(refund.refund)}</dd>
          </div>
        </dl>
      </Panel>
    </div>
  );
}

interface CancelBookingProps {
  booking: Booking;
  /** Null when nothing has been paid. */
  refund: Refund | null;
  onClose: () => void;
}

export function CancelBooking({
  booking,
  refund,
  onClose,
}: CancelBookingProps) {
  const { saveChanges } = useBookingChanges(booking);
  const [isDone, setIsDone] = useState(false);

  if (isDone) {
    return (
      <ActionDone
        title="Booking cancelled"
        description={
          refund
            ? `Your refund is ${formatNaira(refund.refund)}.`
            : "You hadn't paid, so there is nothing to refund."
        }
        note="This is a preview. Cancelling isn't connected yet, so the airline hasn't been told and no money has moved."
        onClose={onClose}
      />
    );
  }

  return (
    <ActionModal
      title="Cancel this booking?"
      description={`This cancels ${whatIsCancelled(booking)}. ${
        refund
          ? "Below is what you'll get back."
          : "You haven't paid yet, so there is no fee and nothing to refund."
      }`}
      Icon={TriangleAlert}
      tone="danger"
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className={modalSecondaryButton}
          >
            Keep booking
          </button>
          <button
            type="button"
            onClick={() => {
              saveChanges({ refund: refund?.refund ?? 0 });
              setIsDone(true);
            }}
            className={modalPrimaryButton}
          >
            Cancel Booking
          </button>
        </>
      }
    >
      {refund && <RefundSummary refund={refund} />}
    </ActionModal>
  );
}
