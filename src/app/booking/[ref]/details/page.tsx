import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BackToSearch, BookingHeader } from "@/components/booking-header";
import { SiteHeader } from "@/components/site-header";
import { BookingColumns } from "@/features/booking/components/booking-columns";
import { FareInfo } from "@/features/booking/components/fare-info";
import { JourneysCard } from "@/features/booking/components/journeys-card";
import {
  continueButton,
  PriceOverview,
} from "@/features/booking/components/price-overview";
import { Itinerary } from "@/features/flights/components/itinerary";
import { getOffer } from "@/features/flights/data/get-offers";

export const metadata: Metadata = { title: "Flight details" };

export default async function DetailsPage({
  params,
}: PageProps<"/booking/[ref]/details">) {
  const { ref } = await params;
  const offer = await getOffer(ref);
  if (!offer) notFound();

  return (
    <>
      <SiteHeader account="sign-in" />
      <BookingHeader
        title="Flight details"
        description="Review your itinerary, baggage and fare rules before you continue."
        currentStep="Flight details"
        bookingReference={offer.reference}
        before={<BackToSearch bookingReference={offer.reference} />}
      />
      <BookingColumns
        offer={offer}
        aside={
          <>
            <PriceOverview offer={offer}>
              <Link
                href={`/booking/${offer.reference}/passengers`}
                className={continueButton}
              >
                Continue to Passenger details
              </Link>
            </PriceOverview>
            <FareInfo offer={offer} />
          </>
        }
      >
        <JourneysCard title="Flight" offer={offer} />
        <Itinerary offer={offer} />
      </BookingColumns>
    </>
  );
}
