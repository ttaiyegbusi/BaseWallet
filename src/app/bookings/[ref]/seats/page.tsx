import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { bookingHref, isUpcoming } from "@/features/bookings/bookings";
import { ChangeSeats } from "@/features/bookings/components/change-seats";
import { getBookingSeats } from "@/features/bookings/data/get-booking-seats";
import { getBooking } from "@/features/bookings/data/get-bookings";

export const metadata: Metadata = { title: "Select seats" };

export default async function BookingSeatsPage({
  params,
}: PageProps<"/bookings/[ref]/seats">) {
  const { ref } = await params;
  const booking = await getBooking(ref);
  if (!booking) notFound();
  if (!isUpcoming(booking)) redirect(bookingHref(booking));

  return (
    <>
      <SiteHeader />
      <ChangeSeats
        booking={booking}
        seatBooking={await getBookingSeats(booking)}
      />
    </>
  );
}
