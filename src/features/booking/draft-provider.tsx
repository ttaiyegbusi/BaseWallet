"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import type { Filters, Sort } from "@/features/flights/filters";
import type { BookingChanges } from "@/features/bookings/changes";
import type { FlightSeats } from "@/features/seats/rules";
import { emptyContact } from "@/features/travellers/data/sample-travellers";
import type { TripChat } from "@/features/trips/types";
import type { Contact, Traveller } from "@/features/travellers/types";

/** What the user has chosen so far. It is lost when the page reloads. */
export interface BookingDraft {
  /** Null until another date than the one searched for is picked. */
  departDate: string | null;
  sort: Sort;
  /** Searches whose flights have been shown, as written in the address. */
  shownSearches: string[];
  /** Null until the user changes the ones the search starts with. */
  filters: Filters | null;
  contact: Contact;
  /** Details typed in, by traveller. */
  travellers: Record<string, Traveller>;
  /** Seats on each flight, by booking reference. */
  seats: Record<string, FlightSeats[]>;
  /** Bags, names and cancellations on booked flights, by reference. */
  changes: Record<string, BookingChanges>;
  /** The chat with the trip planner, and the plan it made. */
  trip: TripChat | null;
}

const EMPTY_DRAFT: BookingDraft = {
  departDate: null,
  sort: "cheapest",
  shownSearches: [],
  filters: null,
  contact: emptyContact,
  travellers: {},
  seats: {},
  changes: {},
  trip: null,
};

type UpdateDraft = (
  change: (draft: BookingDraft) => Partial<BookingDraft>,
) => void;

const DraftContext = createContext<{
  draft: BookingDraft;
  updateDraft: UpdateDraft;
} | null>(null);

/** Keeps the user's choices while they move between the booking steps. */
export function BookingDraftProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const updateDraft = useCallback<UpdateDraft>(
    (change) => setDraft((current) => ({ ...current, ...change(current) })),
    [],
  );
  const value = useMemo(() => ({ draft, updateDraft }), [draft, updateDraft]);
  return <DraftContext value={value}>{children}</DraftContext>;
}

export function useBookingDraft() {
  const value = useContext(DraftContext);
  if (!value) throw new Error("useBookingDraft needs a BookingDraftProvider");
  return value;
}
