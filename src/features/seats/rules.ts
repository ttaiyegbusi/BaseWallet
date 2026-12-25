import type { Flight, Passenger, Seat, SeatBooking } from "./types";

/** One entry per passenger, in booking order. */
export type FlightSeats = (string | null)[];

export function findSeat(flight: Flight, seatId: string): Seat | undefined {
  for (const item of flight.cabin) {
    if (item.type !== "row") continue;
    const seat = item.blocks.flat().find((s) => s.id === seatId);
    if (seat) return seat;
  }
  return undefined;
}

/** Exit rows are for adults only. */
export function canSitIn(passenger: Passenger, seat: Seat): boolean {
  return seat.kind !== "exit" || passenger.type === "adult";
}

/** First passenger without a seat, looking from `from` and wrapping round. */
export function firstWithoutSeat(seats: FlightSeats, from = 0): number {
  for (let step = 0; step < seats.length; step++) {
    const index = (from + step) % seats.length;
    if (!seats[index]) return index;
  }
  return -1;
}

export function countSeated(seats: FlightSeats): number {
  return seats.filter(Boolean).length;
}

export function isComplete(seats: FlightSeats): boolean {
  return seats.every(Boolean);
}

export function seatPrice(
  booking: SeatBooking,
  flightIndex: number,
  seatId: string | null,
): number {
  if (!seatId) return 0;
  const seat = findSeat(booking.flights[flightIndex], seatId);
  return seat ? booking.prices[seat.kind] : 0;
}

export function totalFee(booking: SeatBooking, seats: FlightSeats[]): number {
  return seats.reduce(
    (total, flightSeats, flightIndex) =>
      total +
      flightSeats.reduce<number>(
        (sum, seatId) => sum + seatPrice(booking, flightIndex, seatId),
        0,
      ),
    0,
  );
}

/** Seats from one flight that are also free, and allowed, on another. */
export function copyableSeats(
  booking: SeatBooking,
  source: FlightSeats,
  targetFlightIndex: number,
): FlightSeats {
  const target = booking.flights[targetFlightIndex];
  return source.map((seatId, index) => {
    const seat = seatId ? findSeat(target, seatId) : undefined;
    return seat?.available && canSitIn(booking.passengers[index], seat)
      ? seat.id
      : null;
  });
}
