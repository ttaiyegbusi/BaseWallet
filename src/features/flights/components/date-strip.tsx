import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatNaira } from "@/lib/format-naira";
import { lowestFare } from "../filters";
import { formatDateRange } from "../time";
import { departDateOf, lastDateOf } from "../search";
import type { DateOffers } from "../types";

interface DateStripProps {
  dates: DateOffers[];
  selected: DateOffers;
  onSelect: (departDate: string) => void;
}

export const ARROW =
  "absolute top-1/2 z-10 flex size-6 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-[0_1px_6px_rgb(15_19_31/0.16)] disabled:text-seat-taken";

/** The lowest fare on the days around the search. */
export function DateStrip({ dates, selected, onSelect }: DateStripProps) {
  const index = dates.indexOf(selected);
  const before = dates[index - 1];
  const after = dates[index + 1];

  return (
    <div className="relative">
      <button
        type="button"
        aria-label="Earlier dates"
        disabled={!before}
        onClick={() => onSelect(departDateOf(before.search))}
        className={`${ARROW} -left-3 max-lg:left-0`}
      >
        <ChevronLeft aria-hidden="true" className="size-3.5" />
      </button>
      <ul className="flex overflow-x-auto rounded-2xl bg-white shadow-[0_1px_3px_rgb(15_19_31/0.06)] max-lg:px-5">
        {dates.map((date) => {
          const isSelected = date === selected;
          const departDate = departDateOf(date.search);
          const fare = lowestFare(date.offers);
          return (
            <li
              key={departDate}
              className="min-w-[116px] flex-1 border-line not-last:border-r"
            >
              <button
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelect(departDate)}
                className={`h-[66px] w-full rounded-md border-2 text-sm transition-colors ${
                  isSelected ? "border-brand" : "border-transparent"
                }`}
              >
                <span className="block font-medium">
                  {formatDateRange(departDate, lastDateOf(date.search))}
                </span>
                <span className="mt-0.5 block text-[13px] text-body">
                  {fare !== null && formatNaira(fare)}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        aria-label="Later dates"
        disabled={!after}
        onClick={() => onSelect(departDateOf(after.search))}
        className={`${ARROW} -right-3 max-lg:right-0`}
      >
        <ChevronRight aria-hidden="true" className="size-3.5" />
      </button>
    </div>
  );
}
