"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import { useBookingDraft } from "@/features/booking/draft-provider";
import {
  bookingsInTab,
  matchesFilters,
  matchesSearch,
  NO_BOOKING_FILTERS,
  TABS,
} from "../bookings";
import { withChanges } from "../changes";
import type { Booking, BookingTab } from "../types";
import { BookingCard } from "./booking-card";
import { BookingFilter } from "./booking-filter";

const TAB_IDS = Object.keys(TABS) as BookingTab[];

interface SectionProps {
  title: string;
  /** Leaves the title for screen readers only. */
  hideTitle?: boolean;
  bookings: Booking[];
  nextReference?: string;
}

function Section({ title, hideTitle, bookings, nextReference }: SectionProps) {
  if (bookings.length === 0) return null;
  return (
    <section className="mt-5">
      <h2 className={hideTitle ? "sr-only" : "mb-2.5 text-base font-medium"}>
        {title}
      </h2>
      <div className="flex flex-col gap-3">
        {bookings.map((booking) => (
          <BookingCard
            key={booking.reference}
            booking={booking}
            isNext={booking.reference === nextReference}
          />
        ))}
      </div>
    </section>
  );
}

export function BookingList({
  bookings: savedBookings,
}: {
  bookings: Booking[];
}) {
  const { changes } = useBookingDraft().draft;
  // A booking cancelled a moment ago belongs in the Cancelled tab.
  const bookings = savedBookings.map((booking) =>
    withChanges(booking, changes[booking.reference]),
  );
  const [tab, setTab] = useState<BookingTab>("upcoming");
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(NO_BOOKING_FILTERS);

  const inTab = bookingsInTab(bookings, tab);
  const shown = inTab.filter(
    (booking) =>
      matchesFilters(booking, filters) && matchesSearch(booking, search),
  );
  // Read before searching, so a later flight never takes its place.
  const next = tab === "upcoming" ? inTab.at(0) : undefined;

  function changeTab(nextTab: BookingTab) {
    setTab(nextTab);
    // Each tab has its own statuses and airlines to filter by.
    setFilters(NO_BOOKING_FILTERS);
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 text-[13px]">
        <div role="group" aria-label="Show bookings" className="flex gap-2">
          {TAB_IDS.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === tab}
              onClick={() => changeTab(id)}
              className={`h-10 rounded-full px-3.5 font-medium whitespace-nowrap transition-colors ${
                id === tab ? "bg-brand text-white" : "bg-white"
              }`}
            >
              {TABS[id]} ({bookingsInTab(bookings, id).length})
            </button>
          ))}
        </div>
        <div className="flex gap-2 max-md:w-full">
          <label className="relative max-md:flex-1">
            <span className="sr-only">Search your flights</span>
            <Search
              aria-hidden="true"
              className="absolute top-2.5 left-3 size-5 text-body"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search your flights"
              className="h-10 w-full rounded-full bg-white pr-4 pl-10 text-sm placeholder:text-muted md:w-[296px]"
            />
          </label>
          <BookingFilter
            bookings={inTab}
            filters={filters}
            onChange={setFilters}
          />
        </div>
      </div>

      <p role="status" className="sr-only">
        {shown.length} of {inTab.length} flights
      </p>
      {tab === "upcoming" ? (
        <>
          <Section
            title="Now"
            bookings={shown.filter((booking) => booking === next)}
            nextReference={next?.reference}
          />
          <Section
            title="Later"
            bookings={shown.filter((booking) => booking !== next)}
          />
        </>
      ) : (
        <Section title={TABS[tab]} hideTitle bookings={shown} />
      )}
      {shown.length === 0 && (
        <p className="mt-5 rounded-2xl bg-white px-6 py-12 text-center text-sm text-body">
          {inTab.length === 0
            ? "You have no flights here yet."
            : "No flights match. Try another search or clear the filters."}
        </p>
      )}
    </>
  );
}
