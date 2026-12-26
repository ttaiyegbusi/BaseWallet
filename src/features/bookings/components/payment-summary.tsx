import { ArrowDownToLine } from "lucide-react";
import { useState } from "react";
import { Panel, panelCard } from "@/components/panel";
import { formatDateTime } from "@/features/flights/time";
import { groupSummary } from "@/features/travellers/format";
import { formatNaira } from "@/lib/format-naira";
import type { Booking, Payment } from "../types";
import { DetailRows } from "./detail-rows";

type Row = [name: string, value: string];

function paymentRows(payment: Payment, seatFee: number): Row[] {
  const seatRow = (name: string): Row[] =>
    seatFee > 0 ? [[name, formatNaira(seatFee)]] : [];

  if (payment.status === "due") {
    return [
      ["Amount due", formatNaira(payment.amount + seatFee)],
      ...seatRow("Includes seats"),
      ["Pay by", formatDateTime(payment.payBy)],
    ];
  }
  const isRefund = payment.status === "refunded";
  return [
    [isRefund ? "Amount refunded" : "Amount paid", formatNaira(payment.amount)],
    [isRefund ? "Refunded to" : "Paid from", payment.account],
    ["Date", formatDateTime(payment.date)],
    ["Transaction ID", payment.transactionId],
    ...seatRow("Seats to pay for"),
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
}

export function PaymentSummary({ booking, seatFee }: PaymentSummaryProps) {
  const { payment, passengers } = booking;
  const isDue = payment.status === "due";

  return (
    <Panel title="Payment Summary" note={groupSummary(passengers)}>
      <div className={panelCard}>
        <DetailRows rows={paymentRows(payment, seatFee)} />
        {(isDue || seatFee > 0) && (
          <PayButton amount={isDue ? payment.amount + seatFee : seatFee} />
        )}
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
