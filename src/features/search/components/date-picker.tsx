import { useState } from "react";
import { DAYS_ON_SALE } from "@/features/flights/search";
import {
  addDays,
  addMonths,
  formatMonth,
  isMonth,
  today,
} from "@/features/flights/time";
import type { FareRequest } from "../fares";
import { useDayFares } from "../use-day-fares";
import { Calendar } from "./calendar";
import { Reveal } from "./reveal";

const MONTHS_SHOWN = 12;

export interface DatePickerProps {
  /** A day, or a whole month for its cheapest day. */
  value: string | null;
  /** Another date in the same search, shown for reference. */
  marked?: string | null;
  /** Days before this can't be chosen. */
  earliest?: string | null;
  /** Says where the fares are, once the route is known. */
  faresFrom: (today: string) => FareRequest | null;
  onChoose: (date: string) => void;
}

/** Picks a day by its fare, or a month to fly on its cheapest day. */
export function DatePicker({
  value,
  marked,
  earliest,
  faresFrom,
  onChoose,
}: DatePickerProps) {
  const [now] = useState(today);
  const startsFlexible = value !== null && isMonth(value);
  const [isFlexible, setIsFlexible] = useState(startsFlexible);
  const request = faresFrom(now);
  const fares = useDayFares(request?.href);

  const after = earliest && isMonth(earliest) ? `${earliest}-01` : earliest;
  const first = after && after > now ? after : now;
  const last = addDays(now, DAYS_ON_SALE);
  const months = Array.from({ length: MONTHS_SHOWN }, (_, index) =>
    addMonths(now.slice(0, 7), index),
  );
  const isOnSale = (month: string) =>
    month >= first.slice(0, 7) && month <= last.slice(0, 7);
  const focusedMonth = startsFlexible ? value : null;

  return (
    <div className="px-2 pt-4 pb-3 text-ink lg:px-3 lg:pt-5">
      <div
        role="group"
        aria-label="How to choose"
        className="relative mx-auto grid h-11 w-[254px] max-w-full grid-cols-2 rounded-full bg-canvas p-0.5 text-[13px] font-medium"
      >
        <span
          aria-hidden="true"
          className={`absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] rounded-full bg-white shadow-[0_1px_3px_rgb(15_19_31/0.06)] transition-transform duration-450 ease-glide ${isFlexible ? "translate-x-full" : ""}`}
        />
        {[false, true].map((flexible) => (
          <button
            key={String(flexible)}
            type="button"
            aria-pressed={flexible === isFlexible}
            onClick={() => setIsFlexible(flexible)}
            className={`relative rounded-full transition-colors ${flexible === isFlexible ? "" : "text-muted"}`}
          >
            {flexible ? "Flexible" : "Dates"}
          </button>
        ))}
      </div>

      <Reveal
        isShown={!isFlexible}
        shownClass="grid-rows-[1fr]"
        hiddenClass="grid-rows-[0fr]"
      >
        <div className="pt-3">
          <Calendar
            value={value}
            marked={marked}
            first={first}
            last={last}
            fares={fares === "failed" ? null : fares}
            takesFocus={!startsFlexible}
            onChoose={onChoose}
          />
          <p role="status" className="px-2 text-center text-xs text-muted">
            {!request
              ? "Choose From and To to see fares."
              : fares === "failed"
                ? "Fares couldn’t be loaded. You can still pick a date."
                : `${request.covers}.`}
          </p>
        </div>
      </Reveal>

      <Reveal
        isShown={isFlexible}
        shownClass="grid-rows-[1fr]"
        hiddenClass="grid-rows-[0fr]"
      >
        <div className="px-1 pt-3 lg:px-2">
          <p className="text-center text-sm leading-8 font-medium">Months</p>
          <ul
            aria-label="Months"
            className="mt-1 grid grid-cols-3 gap-2 md:grid-cols-6 lg:gap-2.5"
          >
            {months.map((month) => (
              <li key={month}>
                <button
                  type="button"
                  data-autofocus={month === focusedMonth || undefined}
                  aria-pressed={month === value}
                  disabled={!isOnSale(month)}
                  onClick={() => onChoose(month)}
                  className={`flex h-20 w-full flex-col items-center justify-center gap-1.5 rounded-[18px] text-sm transition-colors lg:h-[104px] lg:gap-2.5 ${
                    month === value
                      ? "bg-brand text-white"
                      : "bg-canvas enabled:hover:bg-brand-soft disabled:text-seat-taken"
                  }`}
                >
                  <span
                    className={
                      month === value || !isOnSale(month) ? "" : "text-muted"
                    }
                  >
                    {month.slice(0, 4)}
                  </span>
                  {formatMonth(month)}
                </button>
              </li>
            ))}
          </ul>
          <p className="pt-3 pb-1 text-center text-xs text-muted">
            We’ll find the cheapest day in the month you pick.
          </p>
        </div>
      </Reveal>
    </div>
  );
}
