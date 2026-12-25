import { getSeatBooking } from "@/features/seats/data/get-seat-booking";

export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/bookings/[ref]/seats">,
) {
  const { ref } = await params;
  const booking = await getSeatBooking(ref);
  if (!booking) {
    return Response.json({ error: "Booking not found" }, { status: 404 });
  }
  return Response.json(booking);
}
