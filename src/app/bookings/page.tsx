import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { SiteHeader } from "@/components/site-header";
import { BookingList } from "@/features/bookings/components/booking-list";
import { getBookings } from "@/features/bookings/data/get-bookings";

export const metadata: Metadata = { title: "Your flight bookings" };

export default async function BookingsPage() {
  return (
    <>
      <SiteHeader />
      <PageHeader
        title="Your Flight Bookings"
        description="View, manage and check in for your trips."
      />
      <main className="relative mx-auto mt-10 max-w-[996px] px-2 pb-20">
        <BookingList bookings={await getBookings()} />
      </main>
    </>
  );
}
