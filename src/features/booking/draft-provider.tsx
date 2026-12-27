"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import {
  type Filters,
  NO_FILTERS,
  type Sort,
} from "@/features/flights/filters";
import type { BookingChanges } from "@/features/bookings/changes";
import type { FlightSeats } from "@/features/seats/rules";
import {
  emptyContact,
  sampleTravellers,
} from "@/features/travellers/data/sample-travellers";
import type { Contact, Traveller } from "@/features/travellers/types";

/** What the user has chosen so far. It is lost when the page reloads. */
export interface BookingDraft {
  /** Null until another date than the one searched for is picked. */
  departDate: string | null;
  sort: Sort;
  filters: Filters;
  contact: Contact;
  travellers: Traveller[];
  /** Seats on each flight, by booking reference. */
  seats: Record<string, FlightSeats[]>;
  /** Bags, names and cancellations on booked flights, by reference. */
  changes: Record<string, BookingChanges>;
}

const EMPTY_DRAFT: BookingDraft = {
  departDate: null,
  sort: "cheapest",
  filters: NO_FILTERS,
  contact: emptyContact,
  travellers: sampleTravellers,
  seats: {},
  changes: {},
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
