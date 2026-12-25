import type { ReactNode } from "react";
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
      <div className="mt-3 flex flex-col gap-3 lg:flex-row lg:items-start lg:gap-6">
        <div className="flex min-w-0 flex-1 flex-col gap-3">{children}</div>
        <aside className="flex shrink-0 flex-col gap-3 lg:w-[359px]">
          {aside}
        </aside>
      </div>
    </main>
  );
}
