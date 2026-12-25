import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SeatPicker } from "@/features/seats/components/seat-picker";
import { getSeatBooking } from "@/features/seats/data/get-seat-booking";

export const metadata: Metadata = { title: "Select seats" };

export default async function SeatsPage({
  params,
}: PageProps<"/booking/[ref]/seats">) {
  const { ref } = await params;
  const booking = await getSeatBooking(ref);
  if (!booking) notFound();

  return (
    <>
      <SiteHeader />
      <SeatPicker booking={booking} />
    </>
  );
}
