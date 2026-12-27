import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { BookingSeats } from "@/features/seats/components/booking-seats";
import { getOffer } from "@/features/flights/data/get-offers";
import { firstLeg } from "@/features/flights/journey";
import { getSeatBooking } from "@/features/seats/data/get-seat-booking";

export const metadata: Metadata = { title: "Select seats" };

export default async function SeatsPage({
  params,
}: PageProps<"/booking/[ref]/seats">) {
  const { ref } = await params;
  const [booking, offer] = await Promise.all([
    getSeatBooking(ref),
    getOffer(ref),
  ]);
  if (!booking || !offer) notFound();

  return (
    <>
      <SiteHeader />
      <BookingSeats
        booking={booking}
        departDate={firstLeg(offer.outbound).departs.slice(0, 10)}
      />
    </>
  );
}
