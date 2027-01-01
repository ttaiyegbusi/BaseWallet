import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BookingHeader, stepRowButton } from "@/components/booking-header";
import { SiteHeader } from "@/components/site-header";
import { ReviewBooking } from "@/features/booking/components/review-booking";
import { StepLink } from "@/features/booking/steps/step-link";
import { getOffer } from "@/features/flights/data/get-offers";
import { getSeatBooking } from "@/features/seats/data/get-seat-booking";

export const metadata: Metadata = { title: "Review and pay" };

/** Put together from the other pages' cards until this step is designed. */
export default async function ReviewPage({
  params,
}: PageProps<"/booking/[ref]/review">) {
  const { ref } = await params;
  const [offer, seatBooking] = await Promise.all([
    getOffer(ref),
    getSeatBooking(ref),
  ]);
  if (!offer || !seatBooking) notFound();

  return (
    <>
      <SiteHeader />
      <BookingHeader
        title="Review and pay"
        description="Check your trip before you pay."
        currentStep="Review and Pay"
        bookingReference={offer.reference}
        before={
          <StepLink
            href={`/booking/${offer.reference}/seats`}
            className={stepRowButton}
          >
            <ChevronLeft aria-hidden="true" className="size-4" />
            Back to seats
          </StepLink>
        }
      />
      <ReviewBooking offer={offer} seatBooking={seatBooking} />
    </>
  );
}
