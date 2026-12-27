"use client";

import type { Booking } from "../types";
import { useBookingChanges } from "../use-booking-changes";
import { StatusBadge } from "./status-badge";

/** Only shown when something isn't as planned. */
export function CurrentStatus({ booking }: { booking: Booking }) {
  const { status } = useBookingChanges(booking).booking;
  if (status === "on-time") return null;
  return (
    <div className="text-[13px]">
      <StatusBadge status={status} />
    </div>
  );
}
