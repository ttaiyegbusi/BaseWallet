import { ArrowRight, PencilLine } from "lucide-react";
import Link from "next/link";
import { Fragment } from "react";
import { groupSizeSummary } from "@/features/travellers/format";
import { AIRPORTS } from "../places";
import {
  departDateOf,
  editSearchHref,
  lastDateOf,
  TRIP_NAMES,
  tripType,
} from "../search";
import { formatDate, formatMonth, isMonth } from "../time";
import type { AirportCode, FlightSearch } from "../types";
import { Dot } from "./dot";
import { CABIN_NAMES } from "./journey-timeline";

/** "Fri, 13 Nov", or "November" while a whole month is searched. */
const longDate = (date: string): string =>
  isMonth(date) ? formatMonth(date) : formatDate(date).replace(" ", ", ");

const BAR = "rounded-2xl bg-[#d2e7fd] p-0.5 text-sm";

/** Every place on the way. A return trip is shown by its outbound flight. */
function placesOf(search: FlightSearch): AirportCode[] {
  const { flights } = search;
  if (tripType(search) !== "multi-city")
    return [flights[0].from, flights[0].to];
  return flights.flatMap(({ from, to }, index) =>
    // Leaving from where the last flight landed doesn't need saying twice.
    index > 0 && flights[index - 1].to === from ? [to] : [from, to],
  );
}

/** The search these flights belong to. */
export function TripBar({ search }: { search: FlightSearch }) {
  const departDate = departDateOf(search);
  const lastDate = lastDateOf(search);
  return (
    <section aria-label="Your search" data-step="trip" className={BAR}>
      <h2 className="flex min-h-9 flex-wrap items-center gap-x-1 px-3 py-1.5 font-semibold">
        {placesOf(search).map((code, index) => (
          <Fragment key={index}>
            {index > 0 && <ArrowRight aria-label="to" className="size-3.5" />}
            {AIRPORTS[code].shortName ?? AIRPORTS[code].city} ({code})
          </Fragment>
        ))}
      </h2>
      <div className="flex min-h-9 items-center justify-between gap-3 rounded-[14px] bg-white px-3 py-1.5">
        <p className="text-[13px] text-body">
          {longDate(departDate)}
          {lastDate !== departDate && ` – ${longDate(lastDate)}`}{" "}
          {lastDate.slice(0, 4)}
          <Dot />
          <span className="whitespace-nowrap">
            {TRIP_NAMES[tripType(search)]}
          </span>
          <Dot />
          {groupSizeSummary(search.group)}
          <Dot />
          {CABIN_NAMES[search.cabin]}
        </p>
        <Link
          href={editSearchHref(search)}
          className="flex shrink-0 items-center gap-1.5 text-brand-text"
        >
          Edit Search
          <PencilLine aria-hidden="true" className="size-3.5" />
        </Link>
      </div>
    </section>
  );
}

/** Holds the place of the bar until the search is known. */
export function TripBarSkeleton() {
  return (
    <div aria-hidden="true" className={BAR}>
      <div className="h-9" />
      <div className="h-9 rounded-[14px] bg-white" />
    </div>
  );
}
