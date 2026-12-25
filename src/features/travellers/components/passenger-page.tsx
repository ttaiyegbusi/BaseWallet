"use client";

import { useId } from "react";
import { BookingColumns } from "@/features/booking/components/booking-columns";
import { FareInfo } from "@/features/booking/components/fare-info";
import { JourneysCard } from "@/features/booking/components/journeys-card";
import {
  continueButton,
  PriceOverview,
} from "@/features/booking/components/price-overview";
import { firstLeg } from "@/features/flights/journey";
import type { Offer } from "@/features/flights/types";
import { TravellerForm } from "./traveller-form";

/** The form, with the order beside it. */
export function PassengerPage({ offer }: { offer: Offer }) {
  const formId = useId();
  return (
    <BookingColumns
      offer={offer}
      aside={
        <>
          <JourneysCard title="Your Order" offer={offer} compact />
          <PriceOverview offer={offer}>
            <button type="submit" form={formId} className={continueButton}>
              Continue to Select seat
            </button>
          </PriceOverview>
          <FareInfo offer={offer} />
        </>
      }
    >
      <TravellerForm
        formId={formId}
        departDate={firstLeg(offer.outbound).departs.slice(0, 10)}
        returnDate={firstLeg(offer.inbound).departs.slice(0, 10)}
        nextHref={`/booking/${offer.reference}/seats`}
      />
    </BookingColumns>
  );
}
