import { ArrowDownToLine } from "lucide-react";
import { useState } from "react";
import { Panel, panelCard } from "@/components/panel";
import { formatDateTime } from "@/features/flights/time";
import { groupSummary } from "@/features/travellers/format";
import { formatNaira } from "@/lib/format-naira";
import type { BookingChanges } from "../changes";
import type { Booking } from "../types";
import { DetailRows } from "./detail-rows";

type Row = [name: string, value: string];

function paymentRows(
  { payment }: Booking,
  seatFee: number,
  { bagFee, refund }: BookingChanges,
): Row[] {
  const feeRow = (name: string, fee: number): Row[] =>
    fee > 0 ? [[name, formatNaira(fee)]] : [];
  const isCancelled = refund !== null;

  if (payment.status === "due" && isCancelled) {
    return [["Amount paid", formatNaira(0)]];
  }

  if (payment.status === "due") {
    return [
      ["Amount due", formatNaira(payment.amount + seatFee + bagFee)],
      ...feeRow("Includes seats", seatFee),
      ...feeRow("Includes extra bags", bagFee),
      ["Pay by", formatDateTime(payment.payBy)],
    ];
  }
  const isRefund = payment.status === "refunded";
  return [
    [isRefund ? "Amount refunded" : "Amount paid", formatNaira(payment.amount)],
    [isRefund ? "Refunded to" : "Paid from", payment.account],
    ["Date", formatDateTime(payment.date)],
    ["Transaction ID", payment.transactionId],
    ...feeRow("Extra bags", bagFee),
    ...(isCancelled
      ? [["Your refund", formatNaira(refund)] satisfies Row]
      : feeRow("Seats to pay for", seatFee)),
  ];
}

function PayButton({ amount }: { amount: number }) {
  const [showNote, setShowNote] = useState(false);
  return (
    <div className="px-3 pt-1.5 pb-3">
      {/* Placeholder: start the checkout from a server route. */}
      <button
        type="button"
        onClick={() => setShowNote(true)}
        className="h-10 w-full rounded-full bg-brand font-medium text-white"
      >
        Pay {formatNaira(amount)}
      </button>
      <p role="status" className="text-[13px] text-danger-text">
        {showNote && (
          <span className="block pt-2">
            Checkout isn&apos;t connected yet. Nothing has been charged.
          </span>
        )}
      </p>
    </div>
  );
}

interface PaymentSummaryProps {
  booking: Booking;
  /** The price of seats chosen since the booking was made. */
  seatFee: number;
  changes: BookingChanges;
}

export function PaymentSummary({
  booking,
  seatFee,
  changes,
}: PaymentSummaryProps) {
  const { payment, passengers } = booking;
  const isDue = payment.status === "due";
  const toPay = isDue ? payment.amount + seatFee + changes.bagFee : seatFee;

  return (
    <Panel title="Payment Summary" note={groupSummary(passengers)}>
      <div className={panelCard}>
        <DetailRows rows={paymentRows(booking, seatFee, changes)} />
        {toPay > 0 && changes.refund === null && <PayButton amount={toPay} />}
      </div>
      {!isDue && (
        <button
          type="button"
          disabled
          title="Receipts aren't built yet"
          className="flex h-[34px] w-full items-center justify-center gap-1.5 text-brand-text"
        >
          Download receipt
          <ArrowDownToLine aria-hidden="true" className="size-3.5" />
        </button>
      )}
    </Panel>
  );
}
