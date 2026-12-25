import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookingHeader, stepRowButton } from "@/components/booking-header";
import { SiteHeader } from "@/components/site-header";
import { getSeatBooking } from "@/features/seats/data/get-seat-booking";
import { formatNaira, routeName } from "@/features/seats/format";

export const metadata: Metadata = { title: "Review and pay" };

/** A stand-in until this step is designed. "Skip" on the seat page opens it. */
export default async function ReviewPage({
  params,
}: PageProps<"/booking/[ref]/review">) {
  const { ref } = await params;
  const booking = await getSeatBooking(ref);
  if (!booking) notFound();

  return (
    <>
      <SiteHeader />
      <BookingHeader
        title="Review and pay"
        description="Check your trip before you pay."
        currentStep="Review and Pay"
        before={
          <Link
            href={`/booking/${booking.reference}/seats`}
            className={stepRowButton}
          >
            <ChevronLeft aria-hidden="true" className="size-4" />
            Back to seats
          </Link>
        }
        after={<span className="hidden w-[122px] md:block" />}
      />
      <main className="relative mx-auto mt-5 max-w-[585px] px-2 pb-20 text-sm">
        <ul className="rounded-2xl bg-white px-5 py-2">
          {booking.flights.map((flight) => (
            <li
              key={flight.id}
              className="flex items-center justify-between border-b border-line py-3"
            >
              <span>
                <span className="block font-medium">{routeName(flight)}</span>
                <span className="block text-xs text-body">
                  {flight.number} · {flight.date}
                </span>
              </span>
              <span className="text-body">No seats chosen</span>
            </li>
          ))}
          <li className="flex justify-between py-3">
            <span className="text-body">Seat fee</span>
            <span className="font-medium">{formatNaira(0)}</span>
          </li>
        </ul>
        <p className="mt-4 text-center text-body">
          Payment isn&apos;t available yet.
        </p>
      </main>
    </>
  );
}
