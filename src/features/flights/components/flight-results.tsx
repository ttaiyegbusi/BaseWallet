"use client";

import { SlidersHorizontal } from "lucide-react";
import { useId, useState } from "react";
import { BookingHeader } from "@/components/booking-header";
import { useBookingDraft } from "@/features/booking/draft-provider";
import { type Filters, matches, NO_FILTERS, sortOffers } from "../filters";
import type { AirlineId, DateOffers } from "../types";
import { DateStrip } from "./date-strip";
import { FilterSidebar } from "./filter-sidebar";
import { OfferCard } from "./offer-card";
import { SortTabs } from "./sort-tabs";
import { TripBar } from "./trip-bar";

interface FlightResultsProps {
  dates: DateOffers[];
  /** Shown until the user picks another date. */
  searchedDate: string;
}

export function FlightResults({ dates, searchedDate }: FlightResultsProps) {
  const { draft, updateDraft } = useBookingDraft();
  const { filters, sort } = draft;
  const filtersId = useId();
  // Only matters on small screens, where the filters start hidden.
  const [showFilters, setShowFilters] = useState(false);

  const departDate = draft.departDate ?? searchedDate;
  const selected =
    dates.find((date) => date.departDate === departDate) ?? dates[0];
  const offers = sortOffers(
    selected.offers.filter((offer) => matches(offer, filters)),
    sort,
  );
  // The first flight starts open, to show what the details look like.
  const [openAirlines, setOpenAirlines] = useState<AirlineId[]>(() =>
    offers.slice(0, 1).map((offer) => offer.airline),
  );

  const changeFilters = (change: Partial<Filters>) =>
    updateDraft((current) => ({ filters: { ...current.filters, ...change } }));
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
            Compare round-trip fares, schedules and stops to London Heathrow.
            <br className="max-sm:hidden" /> Sample fares are per adult in NGN.
            All times are local.
          </>
        }
        currentStep="Available flights"
      />
      <main className="relative mx-auto mt-3 max-w-[985px] px-2 pb-20">
        <TripBar
          departDate={selected.departDate}
          returnDate={selected.returnDate}
        />
        <div className="mt-3 flex flex-col gap-3 lg:flex-row lg:items-start lg:gap-10">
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
              offers={selected.offers}
              filters={filters}
              onChange={changeFilters}
            />
          </aside>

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
                No flights match these filters. Try removing one.
              </p>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
