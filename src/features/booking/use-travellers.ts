import { useMemo } from "react";
import type { FlightSearch } from "@/features/flights/types";
import { travellersFor } from "@/features/travellers/group";
import type { Traveller } from "@/features/travellers/types";
import { useBookingDraft } from "./draft-provider";

/** Everyone in the search, with the details typed in so far. */
export function useTravellers({ group }: FlightSearch): Traveller[] {
  const { travellers } = useBookingDraft().draft;
  return useMemo(() => travellersFor(group, travellers), [group, travellers]);
}
