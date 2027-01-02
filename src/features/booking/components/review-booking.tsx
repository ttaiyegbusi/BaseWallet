"use client";

import { useState } from "react";
import { preload } from "react-dom";
import { Panel } from "@/components/panel";
import { ScrollTarget } from "@/components/scroll-target";
import { PassStage } from "@/features/boarding-pass/components/pass-stage";
import { COVER_IMAGE } from "@/features/boarding-pass/components/passport-book";
import { buildPasses } from "@/features/boarding-pass/passes";
import { buildPassport } from "@/features/boarding-pass/passport";
import { departDateOf } from "@/features/flights/search";
import type { Offer } from "@/features/flights/types";
import { FlightSeatList } from "@/features/seats/components/flight-seat-list";
import { countSeated, totalFee } from "@/features/seats/rules";
import type { SeatBooking } from "@/features/seats/types";
import { groupSummary, toPassenger } from "@/features/travellers/format";
import { useBookingDraft } from "../draft-provider";
import { tripTotal } from "../price";
import { StepLink } from "../steps/step-link";
import { useTravellers } from "../use-travellers";
import { BookingColumns } from "./booking-columns";
import { FareInfo } from "./fare-info";
import { JourneysCard } from "./journeys-card";
import { PaymentMethod } from "./payment-method";
import { PriceOverview } from "./price-overview";

export const REVIEW_SEATS_ID = "seats";

interface ReviewBookingProps {
  offer: Offer;
  seatBooking: SeatBooking;
}

/** Everything chosen so far, with one payment for flights and seats. */
export function ReviewBooking({ offer, seatBooking }: ReviewBookingProps) {
  const { seats: savedSeats } = useBookingDraft().draft;
  const travellers = useTravellers(offer.search);
  const departDate = departDateOf(offer.search);
  const booking: SeatBooking = {
    ...seatBooking,
    passengers: travellers.map((traveller, index) =>
      toPassenger(traveller, index, departDate),
    ),
  };
  const seats =
    savedSeats[offer.reference] ??
    booking.flights.map(() => travellers.map(() => null));
  const seatFee = totalFee(booking, seats);
  const missing =
    travellers.length * booking.flights.length - countSeated(seats.flat());

  const [isPaid, setIsPaid] = useState(false);
  /** The passes, coming from a passport right after paying. */
  // So that the cover is there as soon as the passport closes.
  preload(COVER_IMAGE, { as: "image" });
  const [stage, setStage] = useState<"new" | "again" | null>(null);

  return (
    <BookingColumns
      offer={offer}
      aside={
        <>
          <PriceOverview offer={offer} seatFee={seatFee} />
          <div data-step="pay">
            <PaymentMethod
              total={tripTotal(offer, travellers.length, seatFee)}
              isPaid={isPaid}
              onPaid={() => {
                setIsPaid(true);
                setStage("new");
              }}
              onViewPass={() => setStage("again")}
            />
          </div>
          <FareInfo offer={offer} />
        </>
      }
    >
      <JourneysCard title="Flight" offer={offer} />
      <ScrollTarget id={REVIEW_SEATS_ID}>
        <Panel title="Travellers and seats" note={groupSummary(travellers)}>
          <div className="flex flex-col gap-[3px]">
            {booking.flights.map((flight, index) => (
              <FlightSeatList
                key={flight.id}
                booking={booking}
                flightIndex={index}
                seats={seats[index]}
              />
            ))}
            {missing > 0 && (
              <p className="px-3 py-2 text-[13px] text-body">
                {missing === 1 ? "1 seat isn't" : `${missing} seats aren't`}{" "}
                chosen yet.{" "}
                <StepLink
                  href={`/booking/${offer.reference}/seats`}
                  className="font-medium text-brand-text"
                >
                  Choose seats
                </StepLink>
              </p>
            )}
          </div>
        </Panel>
      </ScrollTarget>
      {stage && (
        <PassStage
          passes={buildPasses(offer, booking.passengers, seats)}
          passport={
            stage === "new"
              ? buildPassport(offer, booking.passengers[0], travellers[0])
              : null
          }
          onClose={() => setStage(null)}
        />
      )}
    </BookingColumns>
  );
}
