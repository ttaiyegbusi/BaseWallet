"use client";

import { ArrowRight, PencilLine } from "lucide-react";
import { useBookingDraft } from "@/features/booking/draft-provider";
import { groupSummary } from "@/features/travellers/format";
import { dateParts, formatDate } from "../time";
import { Dot } from "./dot";

interface TripBarProps {
  departDate: string;
  returnDate: string;
}

function longDate(date: string): string {
  return formatDate(date).replace(" ", ", ");
}

/** The search these flights belong to. */
export function TripBar({ departDate, returnDate }: TripBarProps) {
  const { travellers } = useBookingDraft().draft;
  return (
    <section
      aria-label="Your search"
      className="rounded-2xl bg-[#d2e7fd] p-0.5 text-sm"
    >
      <h2 className="flex h-9 items-center gap-1 px-3 font-semibold">
        Lagos (LOS)
        <ArrowRight aria-label="to" className="size-3.5" />
        London Heathrow (LHR)
      </h2>
      <div className="flex min-h-9 items-center justify-between gap-3 rounded-[14px] bg-white px-3 py-1.5">
        <p className="text-[13px] text-body">
          {longDate(departDate)} – {longDate(returnDate)}{" "}
          {dateParts(returnDate).year}
          <Dot />
          <span className="whitespace-nowrap">Round Trip</span>
          <Dot />
          {groupSummary(travellers)}
          <Dot />
          Economy
        </p>
        {/* Turn this into a link when the search page exists. */}
        <button
          type="button"
          disabled
          title="The search page isn't built yet"
          className="flex shrink-0 items-center gap-1.5 text-brand-text"
        >
          Edit Search
          <PencilLine aria-hidden="true" className="size-3.5" />
        </button>
      </div>
    </section>
  );
}
