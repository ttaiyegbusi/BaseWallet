import { ChevronLeft, ChevronRight } from "lucide-react";
import { type KeyboardEvent, useRef, useState } from "react";
import { addDays } from "@/features/flights/time";

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
/** Airlines sell tickets about this far ahead. */
const DAYS_ON_SALE = 330;

const formatWith = (options: Intl.DateTimeFormatOptions) => {
  const format = new Intl.DateTimeFormat("en-GB", {
    ...options,
    timeZone: "UTC",
  });
  return (date: string) => format.format(new Date(`${date}T00:00:00Z`));
};
const formatMonth = formatWith({ month: "long", year: "numeric" });
const formatDay = formatWith({
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

/** Today where the user is, for example "2026-12-28". */
function today(): string {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 10);
}

const firstOfMonth = (date: string): string => `${date.slice(0, 8)}01`;

function addMonths(month: string, count: number): string {
  const date = new Date(`${month}T00:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + count);
  return date.toISOString().slice(0, 10);
}

/** Every day of the month, after an empty place for each day before it. */
function daysOf(month: string): (string | null)[] {
  const start = new Date(`${month}T00:00:00Z`);
  const emptyPlaces = (start.getUTCDay() + 6) % 7;
  const next = addMonths(month, 1);
  const days: (string | null)[] = Array(emptyPlaces).fill(null);
  for (let day = month; day < next; day = addDays(day, 1)) days.push(day);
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
  /** Days before this can't be chosen. */
  earliest?: string | null;
  onChoose: (date: string) => void;
}

export function Calendar({ value, marked, earliest, onChoose }: CalendarProps) {
  const [now] = useState(today);
  const first = earliest && earliest > now ? earliest : now;
  const last = addDays(now, DAYS_ON_SALE);
  // The day that the arrow keys start from.
  const [focused, setFocused] = useState(
    value && value >= first ? value : first,
  );
  const [month, setMonth] = useState(firstOfMonth(focused));
  const gridRef = useRef<HTMLDivElement>(null);

  function handleKeyDown(event: KeyboardEvent) {
    const step = KEY_STEPS[event.key];
    if (!step) return;
    event.preventDefault();
    const next = addDays(focused, step);
    if (next < first || next > last) return;
    setFocused(next);
    setMonth(firstOfMonth(next));
    // The day may be in a month that isn't on the page yet.
    requestAnimationFrame(() =>
      gridRef.current
        ?.querySelector<HTMLElement>(`[data-day="${next}"]`)
        ?.focus(),
    );
  }

  function showMonth(count: number) {
    const next = addMonths(month, count);
    setMonth(next);
    setFocused(next < first ? first : next);
  }

  const arrow =
    "flex size-8 items-center justify-center rounded-full bg-canvas disabled:text-seat-taken";

  return (
    <div className="p-3 text-sm">
      <div className="flex items-center justify-between">
        <button
          type="button"
          aria-label="Month before"
          disabled={month <= firstOfMonth(first)}
          onClick={() => showMonth(-1)}
          className={arrow}
        >
          <ChevronLeft aria-hidden="true" className="size-4" />
        </button>
        <p aria-live="polite" className="font-medium">
          {formatMonth(month)}
        </p>
        <button
          type="button"
          aria-label="Next month"
          disabled={month >= firstOfMonth(last)}
          onClick={() => showMonth(1)}
          className={arrow}
        >
          <ChevronRight aria-hidden="true" className="size-4" />
        </button>
      </div>
      <div
        aria-hidden="true"
        className="mt-2 grid grid-cols-7 text-center text-xs leading-7 text-muted"
      >
        {WEEKDAYS.map((name) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <div
        ref={gridRef}
        onKeyDown={handleKeyDown}
        className="grid grid-cols-7 justify-items-center gap-y-0.5"
      >
        {daysOf(month).map((day, index) =>
          day === null ? (
            <span key={index} />
          ) : (
            <button
              key={day}
              type="button"
              data-day={day}
              data-autofocus={day === focused || undefined}
              aria-label={formatDay(day)}
              aria-pressed={day === value}
              disabled={day < first || day > last}
              tabIndex={day === focused ? 0 : -1}
              onClick={() => onChoose(day)}
              className={`size-9 rounded-full transition-colors disabled:text-seat-taken ${
                day === value
                  ? "bg-brand font-medium text-white"
                  : day === marked
                    ? "bg-brand-soft text-brand-text"
                    : "enabled:hover:bg-brand-soft"
              }`}
            >
              {Number(day.slice(8))}
            </button>
          ),
        )}
      </div>
    </div>
  );
}
