import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { TripType } from "@/features/flights/types";

const TRIPS: { trip: TripType; name: string }[] = [
  { trip: "one-way", name: "One Way" },
  { trip: "return", name: "Return Trip" },
  { trip: "multi-city", name: "Multi City" },
];

/** The edge in front leaves first and the other catches up, so it stretches. */
const FRONT_EDGE = { type: "spring", stiffness: 560, damping: 40 } as const;
const BACK_EDGE = { type: "spring", stiffness: 260, damping: 27 } as const;

interface TripTabsProps {
  value: TripType;
  onChoose: (trip: TripType) => void;
}

/** The kinds of trip, with a highlight that flows to the chosen one. */
export function TripTabs({ value, onChoose }: TripTabsProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const chosenRef = useRef<HTMLButtonElement>(null);
  const reduceMotion = useReducedMotion();
  // Until the tabs are measured, the chosen one is coloured in by itself.
  const [isMeasured, setIsMeasured] = useState(false);
  const left = useMotionValue(0);
  const right = useMotionValue(0);
  const width = useTransform(() => Math.max(0, right.get() - left.get()));

  // Follows the tabs without moving when their size changes.
  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const observer = new ResizeObserver(() => {
      const tab = chosenRef.current;
      if (!tab) return;
      left.jump(tab.offsetLeft);
      right.jump(tab.offsetLeft + tab.offsetWidth);
      setIsMeasured(true);
    });
    observer.observe(row);
    for (const tab of row.querySelectorAll("button")) observer.observe(tab);
    return () => observer.disconnect();
  }, [left, right]);

  useLayoutEffect(() => {
    const tab = chosenRef.current;
    if (!tab || !isMeasured) return;
    const start = tab.offsetLeft;
    const end = start + tab.offsetWidth;
    if (reduceMotion) {
      left.jump(start);
      right.jump(end);
      return;
    }
    const goesRight = end > right.get();
    // A spring carries on from its current speed if it is already moving.
    animate(left, start, goesRight ? BACK_EDGE : FRONT_EDGE);
    animate(right, end, goesRight ? FRONT_EDGE : BACK_EDGE);
  }, [value, isMeasured, reduceMotion, left, right]);

  return (
    <div
      ref={rowRef}
      role="group"
      aria-label="Kind of trip"
      className="relative isolate flex h-9 items-end gap-1.5 text-sm font-medium"
    >
      {TRIPS.map(({ trip, name }) => {
        const isChosen = trip === value;
        return (
          <button
            key={trip}
            ref={isChosen ? chosenRef : undefined}
            type="button"
            aria-pressed={isChosen}
            onClick={() => onChoose(trip)}
            className={`rounded-t-xl px-4 ${
              isChosen && !isMeasured
                ? "h-9 bg-brand-faint"
                : "h-8 bg-[#d2e7fd]"
            }`}
          >
            <span
              className={`relative z-10 block transition duration-300 ease-glide ${
                isChosen ? "-translate-y-0.5 text-ink" : "text-body"
              }`}
            >
              {name}
            </span>
          </button>
        );
      })}
      {isMeasured && (
        <motion.span
          aria-hidden="true"
          style={{ left, width }}
          className="pointer-events-none absolute bottom-0 h-9 rounded-t-xl bg-brand-faint"
        />
      )}
    </div>
  );
}
