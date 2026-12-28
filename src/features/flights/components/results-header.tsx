import { BookingHeader } from "@/components/booking-header";
import { AIRPORTS } from "../places";
import { tripType } from "../search";
import type { FlightSearch } from "../types";

function describeTrip(search: FlightSearch | null): string {
  if (!search) return "Compare fares, schedules and stops.";
  const type = tripType(search);
  if (type === "multi-city") {
    return `Compare fares, schedules and stops for all ${search.flights.length} flights.`;
  }
  const { city, shortName = city } = AIRPORTS[search.flights[0].to];
  const fares = type === "return" ? "round-trip" : "one-way";
  return `Compare ${fares} fares, schedules and stops to ${shortName}.`;
}

/** The same while flights load and once they are here, so it stays put. */
export function ResultsHeader({ search }: { search: FlightSearch | null }) {
  return (
    <BookingHeader
      title="Available Flight Results"
      description={
        <>
          {describeTrip(search)}
          <br className="max-sm:hidden" /> Sample fares are per adult in NGN.
          All times are local.
        </>
      }
      currentStep="Available flights"
    />
  );
}
