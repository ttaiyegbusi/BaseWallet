import { STATUSES } from "../bookings";
import type { BookingStatus } from "../types";

const TONES = {
  good: { badge: "bg-done-soft text-done-text", dot: "bg-done" },
  warn: { badge: "bg-warn-soft text-warn-text", dot: "bg-warn" },
  bad: { badge: "bg-danger-soft text-danger-text", dot: "bg-danger" },
  neutral: { badge: "bg-line text-body", dot: "bg-muted" },
};

export function StatusBadge({ status }: { status: BookingStatus }) {
  const { name, tone } = STATUSES[status];
  return (
    <span
      className={`flex h-6 items-center gap-1.5 rounded-md px-2 font-medium whitespace-nowrap ${TONES[tone].badge}`}
    >
      <span
        aria-hidden="true"
        className={`size-1.5 rounded-full ${TONES[tone].dot}`}
      />
      {name}
    </span>
  );
}
