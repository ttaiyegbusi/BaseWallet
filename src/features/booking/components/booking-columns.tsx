import type { ReactNode } from "react";
import { Columns } from "@/components/columns";
import { TripBar } from "@/features/flights/components/trip-bar";
import { firstLeg } from "@/features/flights/journey";
import type { Offer } from "@/features/flights/types";

interface BookingColumnsProps {
  offer: Offer;
  children: ReactNode;
  aside: ReactNode;
}

/** The trip bar with a wide and a narrow column under it. */
export function BookingColumns({
  offer,
  children,
  aside,
}: BookingColumnsProps) {
  return (
    <main className="relative mx-auto mt-3 max-w-[985px] px-2 pb-20">
      <TripBar
        departDate={firstLeg(offer.outbound).departs.slice(0, 10)}
        returnDate={firstLeg(offer.inbound).departs.slice(0, 10)}
      />
      <div className="mt-3">
        <Columns aside={aside}>{children}</Columns>
      </div>
    </main>
  );
}
