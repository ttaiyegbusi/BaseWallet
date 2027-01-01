import type { ReactNode } from "react";
import { Columns } from "@/components/columns";
import { TripBar } from "@/features/flights/components/trip-bar";
import type { Offer } from "@/features/flights/types";
import { StepArrival } from "../steps/step-move";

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
      <StepArrival />
      <TripBar search={offer.search} />
      <div className="mt-3">
        <Columns aside={aside}>{children}</Columns>
      </div>
    </main>
  );
}
