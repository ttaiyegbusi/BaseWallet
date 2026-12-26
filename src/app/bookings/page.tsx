import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { Sky } from "@/components/sky";
import { BookingList } from "@/features/bookings/components/booking-list";
import { getBookings } from "@/features/bookings/data/get-bookings";

export const metadata: Metadata = { title: "Your flight bookings" };

export default async function BookingsPage() {
  return (
    <>
      <SiteHeader />
      <main className="relative isolate">
        <Sky />
        <div className="px-4 pt-[60px] text-center">
          <h1 className="text-[42px] leading-[50px] font-semibold tracking-[-0.01em] text-title">
            Your Flight Bookings
          </h1>
          <p className="mt-1.5 text-base text-body">
            View, manage and check in for your trips.
          </p>
        </div>
        <div className="mx-auto mt-10 max-w-[996px] px-2 pb-20">
          <BookingList bookings={await getBookings()} />
        </div>
      </main>
    </>
  );
}
