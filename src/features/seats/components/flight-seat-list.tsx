import { formatSeatFee } from "../format";
import { seatPrice, type FlightSeats } from "../rules";
import type { SeatBooking } from "../types";
import { PersonIcon } from "./person-icon";

interface FlightSeatListProps {
  booking: SeatBooking;
  flightIndex: number;
  seats: FlightSeats;
}

/** A white card with every passenger's seat and price on one flight. */
export function FlightSeatList({
  booking,
  flightIndex,
  seats,
}: FlightSeatListProps) {
  const flight = booking.flights[flightIndex];
  return (
    <section className="rounded-xl bg-white px-3 pt-3 pb-2 text-sm">
      <div className="flex items-center justify-between pb-1.5">
        <h3 className="font-medium">
          Flight {flightIndex + 1} of {booking.flights.length}
        </h3>
        <p className="flex items-center text-body">
          {flight.number}
          <span aria-hidden="true" className="mx-2.5 h-3 w-px bg-line-strong" />
          {flight.date}
        </p>
      </div>
      <ul>
        {booking.passengers.map((passenger, index) => {
          const seatId = seats[index];
          return (
            <li key={passenger.id} className="flex h-[37px] items-center gap-2">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-canvas">
                <PersonIcon className="h-3" />
              </span>
              <span className="min-w-0 flex-1 truncate">
                {passenger.fullName}
              </span>
              {seatId ? (
                <span className="text-body">
                  <span className="font-medium text-ink">{seatId}</span>
                  <span className="mx-1.5 text-muted">·</span>
                  {formatSeatFee(seatPrice(booking, flightIndex, seatId))}
                </span>
              ) : (
                <span className="font-medium text-danger">No Seat</span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
