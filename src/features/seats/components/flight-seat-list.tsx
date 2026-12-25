import { formatSeatFee, routeName } from "../format";
import { seatPrice, type FlightSeats } from "../rules";
import type { SeatBooking } from "../types";
import { toneOf } from "./tone";

interface FlightSeatListProps {
  booking: SeatBooking;
  flightIndex: number;
  seats: FlightSeats;
}

/** Every passenger's seat and fee on one flight. */
export function FlightSeatList({
  booking,
  flightIndex,
  seats,
}: FlightSeatListProps) {
  const flight = booking.flights[flightIndex];
  return (
    <section
      data-tone={toneOf(flightIndex)}
      className="overflow-hidden rounded-[14px] border border-line"
    >
      <div className="flex justify-between bg-accent-soft px-3.5 py-2 text-[13px]">
        <h3 className="font-semibold text-accent-text">{routeName(flight)}</h3>
        <span className="text-muted">
          {flight.number} · {flight.date}
        </span>
      </div>
      <ul>
        {booking.passengers.map((passenger, index) => {
          const seatId = seats[index];
          return (
            <li
              key={passenger.id}
              className="flex items-center gap-2.5 border-t border-line px-3.5 py-1.5 text-sm"
            >
              <span
                className={`w-13 font-semibold ${seatId ? "text-accent-text" : "text-danger-text"}`}
              >
                {seatId ?? "No seat"}
              </span>
              <span className="flex-1">{passenger.fullName}</span>
              <span className="text-muted">
                {seatId &&
                  formatSeatFee(seatPrice(booking, flightIndex, seatId))}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
