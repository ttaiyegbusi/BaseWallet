import { Panel, panelCard } from "@/components/panel";
import { priceLines, tripTotal } from "@/features/booking/price";
import { groupTotal } from "@/features/flights/search";
import type { Offer } from "@/features/flights/types";
import { formatNaira } from "@/lib/format-naira";
import { describeNights, describeTravellers } from "../describe";
import { nightsThere, roomsFor, stayTotal } from "../plan";
import type { Stay } from "../types";

interface TripCostsProps {
  offer: Offer;
  stay: Stay | null;
  /** The user took the flights out of the trip. */
  hasNoFlight: boolean;
}

/** The flights cost the same here as on the booking pages. */
export function TripCosts({ offer, stay, hasNoFlight }: TripCostsProps) {
  const people = groupTotal(offer.search.group);
  const nights = nightsThere(offer);
  const rooms = roomsFor(people);
  const flights = hasNoFlight ? 0 : tripTotal(offer, people);
  const total = flights + (stay ? stayTotal(stay, nights, rooms) : 0);
  const row = "flex min-h-[30px] items-center justify-between gap-3";

  return (
    <Panel title="What it costs" note={describeTravellers(offer.search.group)}>
      <div className={`${panelCard} px-3 pt-[7px] pb-2.5`}>
        <dl>
          {(hasNoFlight ? [] : priceLines(offer, people)).map(
            ({ name, each, total }) => (
              <div key={name} className={row}>
                <dt className="text-body">
                  {name}, {people} × {formatNaira(each)}
                </dt>
                <dd className="font-medium">{formatNaira(total)}</dd>
              </div>
            ),
          )}
          {hasNoFlight ? (
            <div className={row}>
              <dt className="text-body">Flights</dt>
              <dd className="text-muted">Not in your trip</dd>
            </div>
          ) : (
            <div className={`${row} mt-1.5 border-t border-line pt-1.5`}>
              <dt className="text-body">Flights, there and back</dt>
              <dd className="font-medium">{formatNaira(flights)}</dd>
            </div>
          )}
          {stay && (
            <div className={row}>
              <dt className="text-body">
                {stay.name}, {describeNights(nights)}, {rooms}{" "}
                {rooms === 1 ? "room" : "rooms"}
              </dt>
              <dd className="font-medium">
                {formatNaira(stayTotal(stay, nights, rooms))}
              </dd>
            </div>
          )}
          <div className={`${row} mt-1.5 border-t border-line pt-1.5`}>
            <dt className="font-medium">
              {stay ? "Estimated total" : "Total"}
            </dt>
            <dd className="text-lg font-semibold">{formatNaira(total)}</dd>
          </div>
        </dl>
        <p className="mt-1.5 text-[13px] text-muted">
          {stay
            ? `${hasNoFlight ? "" : "Only the flights are booked here. "}You pay for the stay, food and things to do yourself.`
            : "Stays, food and things to do are not included."}
        </p>
      </div>
    </Panel>
  );
}
