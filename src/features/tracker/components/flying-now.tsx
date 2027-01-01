import { Plane, TicketsPlane } from "lucide-react";
import { AIRPORTS } from "@/features/flights/places";
import { fieldPill } from "@/features/search/components/field";
import { getFlightsInAir, getOwnFlight } from "../data/get-flights";
import type { TrackedFlight } from "../types";
import { FlightLink } from "./tracker-link";

const routeOf = ({ leg }: TrackedFlight): string =>
  `${AIRPORTS[leg.from].city} to ${AIRPORTS[leg.to].city}`;

/** The user's own next flight, and a few that are in the air. */
export async function FlyingNow() {
  const own = await getOwnFlight();
  const inAir = (await getFlightsInAir(4))
    .filter(({ id }) => id !== own?.id)
    .slice(0, 3);
  return (
    <div className="tracker-row mt-4 flex flex-wrap items-center justify-center gap-2 text-sm font-medium">
      {own && (
        <FlightLink
          flight={own}
          className="flex h-9 items-center gap-2 rounded-full bg-brand-soft px-3 whitespace-nowrap text-brand transition-colors hover:text-brand-text"
        >
          <TicketsPlane aria-hidden="true" className="size-4" />
          Your flight: {routeOf(own)}
        </FlightLink>
      )}
      {inAir.length > 0 && (
        <>
          <p
            id="in-the-air"
            className="rounded-full bg-white/80 px-2 py-1 font-normal text-body"
          >
            In the air now
          </p>
          <ul aria-labelledby="in-the-air" className="contents">
            {inAir.map((flight) => (
              <li key={flight.id}>
                <FlightLink flight={flight} className={fieldPill}>
                  <Plane aria-hidden="true" className="size-4" />
                  {routeOf(flight)}
                </FlightLink>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
