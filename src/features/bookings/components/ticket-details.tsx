import { PencilLine } from "lucide-react";
import { Panel, panelCard } from "@/components/panel";
import { CABIN_NAMES } from "@/features/flights/components/journey-timeline";
import { isUpcoming } from "../bookings";
import { countBags } from "../changes";
import type { Booking } from "../types";
import { DetailRows } from "./detail-rows";

interface TicketDetailsProps {
  booking: Booking;
  /** Bags added for each passenger. */
  extraBags: number[];
}

export function TicketDetails({ booking, extraBags }: TicketDetailsProps) {
  const extraCount = countBags(extraBags);
  const { cabin, cabinBagKg, checkedBag, payment, email } = booking;
  return (
    <Panel
      title="Ticket and Baggage"
      note={
        isUpcoming(booking) && (
          // Turn this into a link when the page behind it exists.
          <button
            type="button"
            disabled
            title="Editing isn't built yet"
            className="flex items-center gap-1 text-sm text-brand-text"
          >
            Edit
            <PencilLine aria-hidden="true" className="size-3.5" />
          </button>
        )
      }
    >
      <div className={panelCard}>
        <DetailRows
          rows={[
            ["Cabin Class", CABIN_NAMES[cabin]],
            ["Cabin bag", `1 × ${cabinBagKg}kg per person`],
            [
              "Checked bags",
              checkedBag
                ? `${checkedBag.count} × ${checkedBag.kg}kg per person`
                : "Not included",
            ],
            ...(extraCount > 0
              ? [["Extra bags", String(extraCount)] as [string, string]]
              : []),
            [
              // The ticket is only issued once the booking is paid for.
              payment.status === "due" ? "Ticket goes to" : "Ticket sent to",
              email,
            ],
          ]}
        />
      </div>
    </Panel>
  );
}
