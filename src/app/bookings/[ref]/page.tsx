import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { SiteHeader } from "@/components/site-header";
import { bookingTitle } from "@/features/bookings/bookings";
import { BookingDetails } from "@/features/bookings/components/booking-details";
import { CurrentStatus } from "@/features/bookings/components/current-status";
import { getBookingSeats } from "@/features/bookings/data/get-booking-seats";
import {
  getBooking,
  getBookingFees,
} from "@/features/bookings/data/get-bookings";
import { Dot } from "@/features/flights/components/dot";
import { firstLeg } from "@/features/flights/journey";

export const metadata: Metadata = { title: "Your booking" };

export default async function BookingPage({
  params,
}: PageProps<"/bookings/[ref]">) {
  const { ref } = await params;
  const booking = await getBooking(ref);
  if (!booking) notFound();

  return (
    <>
      <SiteHeader />
      <PageHeader
        title={bookingTitle(booking)}
        description={
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
            <p>
              {firstLeg(booking.journey).flightNumber}
              <Dot />
              {booking.aircraft}
            </p>
            <CurrentStatus booking={booking} />
          </div>
        }
      />
      <main className="relative mx-auto mt-10 max-w-[996px] px-2 pb-20">
        <BookingDetails
          booking={booking}
          seatBooking={await getBookingSeats(booking)}
          fees={await getBookingFees()}
        />
      </main>
    </>
  );
}
