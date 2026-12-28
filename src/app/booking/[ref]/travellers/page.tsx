import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BackToSearch, BookingHeader } from "@/components/booking-header";
import { SiteHeader } from "@/components/site-header";
import { getOffer } from "@/features/flights/data/get-offers";
import { PassengerPage } from "@/features/travellers/components/passenger-page";

export const metadata: Metadata = { title: "Traveller information" };

export default async function PassengersPage({
  params,
}: PageProps<"/booking/[ref]/travellers">) {
  const { ref } = await params;
  const offer = await getOffer(ref);
  if (!offer) notFound();

  return (
    <>
      <SiteHeader showNav={false} />
      <BookingHeader
        title="Traveller Information"
        description="Review your itinerary, baggage and fare rules before you continue."
        currentStep="Traveller information"
        bookingReference={offer.reference}
        before={<BackToSearch bookingReference={offer.reference} />}
      />
      <PassengerPage offer={offer} />
    </>
  );
}
