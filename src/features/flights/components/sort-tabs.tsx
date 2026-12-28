import { ChevronDown } from "lucide-react";
import { formatNairaShort } from "@/lib/format-naira";
import { type Sort, SORTS, sortOffers } from "../filters";
import { farePrice, journeyMinutes } from "../journey";
import { formatDuration } from "../time";
import type { Offer } from "../types";
import { Dot } from "./dot";

const MAIN_SORTS: Sort[] = ["cheapest", "best", "fastest"];
const OTHER_SORTS: Sort[] = [
  "earliest-departure",
  "latest-departure",
  "earliest-arrival",
];

interface SortTabsProps {
  /** The flights left after filtering. */
  offers: Offer[];
  sort: Sort;
  onSort: (sort: Sort) => void;
}

const TAB = "relative flex-1 px-3 py-2 text-left whitespace-nowrap";

function Underline() {
  return (
    <span
      aria-hidden="true"
      className="absolute inset-x-0 bottom-0 h-0.5 bg-brand"
    />
  );
}

export function SortTabs({ offers, sort, onSort }: SortTabsProps) {
  const isOther = OTHER_SORTS.includes(sort);
  const otherSort = isOther ? sort : OTHER_SORTS[0];

  return (
    <div
      role="group"
      aria-label="Sort flights"
      className="flex overflow-x-auto overflow-y-hidden rounded-2xl bg-white text-sm shadow-[0_1px_3px_rgb(15_19_31/0.06)]"
    >
      {MAIN_SORTS.map((option) => {
        const first = sortOffers(offers, option).at(0);
        const isSelected = option === sort;
        return (
          <button
            key={option}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSort(option)}
            className={`${TAB} ${isSelected ? "text-brand-text" : ""}`}
          >
            <span className="block font-medium">{SORTS[option]}</span>
            <span
              className={`mt-0.5 block text-[13px] ${isSelected ? "" : "text-body"}`}
            >
              {first ? (
                <>
                  {formatNairaShort(farePrice(first))}
                  <Dot />
                  {formatDuration(journeyMinutes(first.journeys[0]))}
                </>
              ) : (
                "No results"
              )}
            </span>
            {isSelected && <Underline />}
          </button>
        );
      })}
      <div className={`${TAB} ${isOther ? "text-brand-text" : ""}`}>
        <span className="block font-medium">Other Options</span>
        <span
          className={`mt-0.5 block text-[13px] ${isOther ? "" : "text-body"}`}
        >
          {SORTS[otherSort]}
        </span>
        <ChevronDown
          aria-hidden="true"
          className="absolute top-1/2 right-3 size-4 -translate-y-1/2"
        />
        {isOther && <Underline />}
        {/* Covers the tab, so the whole of it opens the list. */}
        <select
          aria-label="Other ways to sort"
          value={isOther ? sort : ""}
          onChange={(event) => onSort(event.target.value as Sort)}
          className="absolute inset-0 w-full cursor-pointer opacity-0"
        >
          <option value="" disabled>
            Choose an order
          </option>
          {OTHER_SORTS.map((option) => (
            <option key={option} value={option}>
              {SORTS[option]}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
