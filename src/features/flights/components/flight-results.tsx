"use client";

import { SlidersHorizontal } from "lucide-react";
import { useId, useState } from "react";
import { BookingHeader } from "@/components/booking-header";
import { useBookingDraft } from "@/features/booking/draft-provider";
import {
  type Filters,
  filtersFor,
  matches,
  NO_FILTERS,
  sortOffers,
} from "../filters";
import { AIRPORTS } from "../places";
import { departDateOf, tripType } from "../search";
import { formatDate, formatMonth, isMonth } from "../time";
import type { AirlineId, DateOffers, FlightSearch } from "../types";
import { DateStrip } from "./date-strip";
import { FilterSidebar } from "./filter-sidebar";
import { OfferCard } from "./offer-card";
import { SortTabs } from "./sort-tabs";
import { TripBar } from "./trip-bar";

interface FlightResultsProps {
  search: FlightSearch;
  /** The search as it was asked for, which can have whole months. */
  asked: FlightSearch;
  /** The dates searched for and the days around them. */
  dates: DateOffers[];
}

const dayList = new Intl.ListFormat("en-GB");

function describeTrip(search: FlightSearch): string {
  const type = tripType(search);
  if (type === "multi-city") {
    return `Compare fares, schedules and stops for all ${search.flights.length} flights.`;
  }
  const { city, shortName = city } = AIRPORTS[search.flights[0].to];
  const fares = type === "return" ? "round-trip" : "one-way";
  return `Compare ${fares} fares, schedules and stops to ${shortName}.`;
}

/** Says which days were picked, for someone who only chose months. */
function describePicks(
  search: FlightSearch,
  asked: FlightSearch,
): string | null {
  const months = asked.flights.map(({ date }) => date).filter(isMonth);
  if (months.length === 0) return null;
  const days = search.flights
    .filter((_, index) => isMonth(asked.flights[index].date))
    .map(({ date }) => formatDate(date));
  return days.length === 1
    ? `We picked ${days[0]}, the cheapest day in ${formatMonth(months[0])}.`
    : `We picked the cheapest days in the months you chose: ${dayList.format(days)}.`;
}

export function FlightResults({ search, asked, dates }: FlightResultsProps) {
  const { draft, updateDraft } = useBookingDraft();
  const { sort } = draft;
  const startFilters = filtersFor(search);
  const filters = draft.filters ?? startFilters;
  const filtersId = useId();
  // Only matters on small screens, where the filters start hidden.
  const [showFilters, setShowFilters] = useState(false);

  const onDate = (departDate: string | null) =>
    dates.find((date) => departDateOf(date.search) === departDate);
  const selected =
    onDate(draft.departDate) ?? onDate(departDateOf(search)) ?? dates[0];
  const picks =
    departDateOf(selected.search) === departDateOf(search)
      ? describePicks(search, asked)
      : null;
  const offers = sortOffers(
    selected.offers.filter((offer) => matches(offer, filters)),
    sort,
  );
  // The first flight starts open, to show what the details look like.
  const [openAirlines, setOpenAirlines] = useState<AirlineId[]>(() =>
    offers.slice(0, 1).map((offer) => offer.airline),
  );

  const changeFilters = (change: Partial<Filters>) =>
    updateDraft((current) => ({
      filters: { ...(current.filters ?? startFilters), ...change },
    }));
  const clearFilters = () => updateDraft(() => ({ filters: NO_FILTERS }));
  const isFiltered = Object.entries(filters).some(([, value]) =>
    Array.isArray(value) ? value.length > 0 : Boolean(value),
  );

  return (
    <>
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
      <main className="relative mx-auto mt-3 max-w-[985px] px-2 pb-20">
        <TripBar search={selected.search} />
        {picks && (
          <p className="mt-3 rounded-2xl bg-brand-soft px-4 py-2.5 text-[13px] text-body">
            {picks} Choose another day below, or edit your search.
          </p>
        )}
        <div className="mt-3 flex flex-col gap-3 lg:flex-row lg:items-start lg:gap-10">
          {selected.offers.length > 0 && (
            <>
              <button
                type="button"
                aria-expanded={showFilters}
                aria-controls={filtersId}
                onClick={() => setShowFilters(!showFilters)}
                className="flex h-11 items-center justify-center gap-2 rounded-2xl bg-white text-sm font-medium lg:hidden"
              >
                <SlidersHorizontal aria-hidden="true" className="size-4" />
                {showFilters ? "Hide filters" : "Show filters"}
              </button>
              <aside
                id={filtersId}
                aria-label="Filters"
                className={`shrink-0 lg:block lg:w-[259px] ${showFilters ? "" : "max-lg:hidden"}`}
              >
                <FilterSidebar
                  search={selected.search}
                  offers={selected.offers}
                  filters={filters}
                  onChange={changeFilters}
                />
              </aside>
            </>
          )}

          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <DateStrip
              dates={dates}
              selected={selected}
              onSelect={(date) => updateDraft(() => ({ departDate: date }))}
            />
            <SortTabs
              offers={offers}
              sort={sort}
              onSort={(next) => updateDraft(() => ({ sort: next }))}
            />
            <p
              role="status"
              className={
                isFiltered
                  ? "flex justify-between px-3 text-[13px] text-body"
                  : "sr-only"
              }
            >
              {offers.length} of {selected.offers.length} flights
              {isFiltered && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="font-medium text-brand-text"
                >
                  Clear filters
                </button>
              )}
            </p>
            {offers.map((offer) => (
              <OfferCard
                key={offer.airline}
                offer={offer}
                isOpen={openAirlines.includes(offer.airline)}
                onToggle={() =>
                  setOpenAirlines((open) =>
                    open.includes(offer.airline)
                      ? open.filter((id) => id !== offer.airline)
                      : [...open, offer.airline],
                  )
                }
              />
            ))}
            {offers.length === 0 && (
              <p className="rounded-2xl bg-white px-6 py-12 text-center text-sm text-body">
                {selected.offers.length > 0
                  ? "No flights match these filters. Try removing one."
                  : "No flights fit these dates. Pick another day above or edit your search."}
              </p>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
