import { useBookingDraft } from "@/features/booking/draft-provider";
import { type BookingChanges, noChanges, withChanges } from "./changes";
import type { Booking } from "./types";

/** A booking with what the user has changed. It is lost on reload. */
export function useBookingChanges(savedBooking: Booking) {
  const { draft, updateDraft } = useBookingDraft();
  const { reference } = savedBooking;
  const changes = draft.changes[reference] ?? noChanges(savedBooking);

  /** Placeholder: send the change to a server route first. */
  function saveChanges(change: Partial<BookingChanges>) {
    updateDraft((current) => ({
      changes: {
        ...current.changes,
        [reference]: {
          ...(current.changes[reference] ?? noChanges(savedBooking)),
          ...change,
        },
      },
    }));
  }

  return { booking: withChanges(savedBooking, changes), changes, saveChanges };
}
