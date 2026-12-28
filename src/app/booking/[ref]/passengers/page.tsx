import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BackToSearch, BookingHeader } from "@/components/booking-header";
import { SiteHeader } from "@/components/site-header";
import { getOffer } from "@/features/flights/data/get-offers";
import { PassengerPage } from "@/features/travellers/components/passenger-page";

export const metadata: Metadata = { title: "Passenger information" };

export default async function PassengersPage({
  params,
}: PageProps<"/booking/[ref]/passengers">) {
  const { ref } = await params;
  const offer = await getOffer(ref);
  if (!offer) notFound();

  return (
    <>
      <SiteHeader showNav={false} account="sign-in-with-icon" />
      <BookingHeader
        title="Passenger Information"
        description="Review your itinerary, baggage and fare rules before you continue."
        currentStep="Passenger information"
        bookingReference={offer.reference}
        before={<BackToSearch bookingReference={offer.reference} />}
      />
      <PassengerPage offer={offer} />
    </>
  );
}
