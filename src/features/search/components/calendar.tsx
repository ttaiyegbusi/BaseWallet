import { ChevronLeft, ChevronRight } from "lucide-react";
import { type KeyboardEvent, useRef, useState } from "react";
import {
  addDays,
  addMonths,
  formatMonth,
  isMonth,
} from "@/features/flights/time";
import type { DayFares } from "@/features/flights/types";
import { formatNairaShort } from "@/lib/format-naira";
import { fareLevels } from "../fares";

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];
const LEVELS = {
  low: { color: "text-done", note: ", low fare" },
  high: { color: "text-danger-text", note: ", high fare" },
};

const dayFormat = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const formatDay = (date: string): string =>
  dayFormat.format(new Date(`${date}T00:00:00Z`));

/** Every day of the month, after an empty place for each day before it. */
function daysOf(month: string): (string | null)[] {
  const start = new Date(`${month}-01T00:00:00Z`);
  const emptyPlaces = (start.getUTCDay() + 6) % 7;
  const next = `${addMonths(month, 1)}-01`;
  const days: (string | null)[] = Array(emptyPlaces).fill(null);
  for (let day = `${month}-01`; day < next; day = addDays(day, 1)) {
    days.push(day);
  }
  return days;
}

const KEY_STEPS: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7,
  ArrowDown: 7,
};

interface CalendarProps {
  value: string | null;
  /** Another date in the same search, shown for reference. */
  marked?: string | null;
  /** The first and last days that can be chosen. */
  first: string;
  last: string;
  fares: DayFares | null;
  /** Whether it takes the focus when it opens. */
  takesFocus: boolean;
  onChoose: (date: string) => void;
}

/** Two months side by side, or one on a small screen, with a fare a day. */
export function Calendar({
  value,
  marked,
  first,
  last,
  fares,
  takesFocus,
  onChoose,
}: CalendarProps) {
  // The day that the arrow keys start from.
  const [focused, setFocused] = useState(
    value && !isMonth(value) && value >= first ? value : first,
  );
  const [month, setMonth] = useState(focused.slice(0, 7));
  const monthsRef = useRef<HTMLDivElement>(null);
  const levelOf = fares && fareLevels(fares);
  const firstMonth = first.slice(0, 7);
  const lastMonth = last.slice(0, 7);

  function focusDay(day: string): boolean {
    const button = monthsRef.current?.querySelector<HTMLElement>(
      `[data-day="${day}"]`,
    );
    // The second month is hidden on a small screen.
    if (!button?.offsetParent) return false;
    button.focus();
    return true;
  }

  function handleKeyDown(event: KeyboardEvent) {
    const step = KEY_STEPS[event.key];
    if (!step) return;
    event.preventDefault();
    const next = addDays(focused, step);
    if (next < first || next > last) return;
    setFocused(next);
    if (focusDay(next)) return;
    setMonth(next.slice(0, 7));
    requestAnimationFrame(() => focusDay(next));
  }

  function showMonth(count: number) {
    const next = addMonths(month, count);
    setMonth(next);
    setFocused(next <= firstMonth ? first : `${next}-01`);
  }

  function dayButton(day: string) {
    const isOnSale = day >= first && day <= last;
    const fare = isOnSale ? fares?.[day] : undefined;
    const level = fare === undefined ? null : levelOf?.(fare);
    return (
      <button
        key={day}
        type="button"
        data-day={day}
        data-autofocus={(takesFocus && day === focused) || undefined}
        aria-label={[
          formatDay(day),
          fare === undefined ? "" : `, ${formatNairaShort(fare)}`,
          level ? LEVELS[level].note : "",
        ].join("")}
        aria-pressed={day === value}
        disabled={!isOnSale}
        tabIndex={day === focused ? 0 : -1}
        onClick={() => onChoose(day)}
        className="group flex h-14 flex-col items-center rounded-xl outline-offset-0 disabled:text-seat-taken sm:h-16 lg:h-20"
      >
        <span
          className={`flex size-[30px] items-center justify-center rounded-full text-sm transition-colors lg:size-[33px] ${
            day === value
              ? "bg-brand text-white"
              : day === marked
                ? "bg-brand-soft text-brand-text"
                : "group-enabled:group-hover:bg-brand-soft"
          }`}
        >
          {Number(day.slice(8))}
        </span>
        {fare !== undefined && (
          <span
            className={`text-[11px] leading-5 tracking-tight transition-opacity duration-300 sm:text-xs sm:leading-5 lg:mt-[7px] lg:text-sm lg:leading-5 starting:opacity-0 ${level ? LEVELS[level].color : "text-muted"}`}
          >
            {formatNairaShort(fare)}
          </span>
        )}
      </button>
    );
  }

  const arrow =
    "absolute top-0 flex size-8 items-center justify-center rounded-full bg-canvas transition-colors enabled:hover:bg-brand-soft disabled:text-seat-taken";

  return (
    <div className="relative">
      <button
        type="button"
        aria-label="Month before"
        disabled={month <= firstMonth}
        onClick={() => showMonth(-1)}
        className={`${arrow} left-1 lg:left-3.5`}
      >
        <ChevronLeft aria-hidden="true" className="size-4" />
      </button>
      <button
        type="button"
        aria-label="Next month"
        disabled={month >= lastMonth}
        onClick={() => showMonth(1)}
        // With two months on show, the last one comes into view sooner.
        className={`${arrow} right-1 lg:right-3.5 ${addMonths(month, 1) >= lastMonth ? "md:invisible" : ""}`}
      >
        <ChevronRight aria-hidden="true" className="size-4" />
      </button>
      <div
        ref={monthsRef}
        onKeyDown={handleKeyDown}
        className="grid gap-x-[26px] md:grid-cols-2"
      >
        {[month, addMonths(month, 1)].map((shown, index) => (
          <div key={shown} className={index === 1 ? "max-md:hidden" : ""}>
            <p
              aria-live="polite"
              className="text-center text-sm leading-8 font-medium"
            >
              {formatMonth(shown)}
              <span className="sr-only"> {shown.slice(0, 4)}</span>
            </p>
            <div
              aria-hidden="true"
              className="mt-1.5 grid grid-cols-7 text-center text-sm leading-8 text-muted lg:mb-1.5"
            >
              {WEEKDAYS.map((name, place) => (
                <span key={place}>{name}</span>
              ))}
            </div>
            <div className="grid grid-cols-7">
              {daysOf(shown).map((day, place) =>
                day === null ? <span key={place} /> : dayButton(day),
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
