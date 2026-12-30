import { animate, motionValue } from "motion/react";

/**
 * Where the glass is, in pixels from the left of the bar. Every page has its own
 * header, so this lives outside them and the glass carries on across pages.
 */
export const left = motionValue(0);
export const right = motionValue(0);
/** 0 when it rests as a flat highlight, 1 when it's lifted, clear glass. */
export const lift = motionValue(0);

/** The edge in front leaves first and the other catches up, so it stretches. */
const FRONT_EDGE = { type: "spring", stiffness: 300, damping: 25 } as const;
const BACK_EDGE = { type: "spring", stiffness: 150, damping: 18.5 } as const;
const LIFT = { type: "spring", stiffness: 520, damping: 34 } as const;
const DROP = { type: "spring", stiffness: 210, damping: 19 } as const;
/** How close both edges are when the glass starts to come down. */
const NEARLY_THERE = 7;

interface Place {
  name: string;
  start: number;
  end: number;
}

let place: Place | null = null;
let isTravelling = false;
const listeners = new Set<() => void>();

export function isPlaced() {
  return place !== null;
}

export function onPlaced(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Flows to a tab, from wherever the glass is now. */
export function moveTo(next: Place, isStill: boolean) {
  const last = place;
  if (
    last?.name === next.name &&
    last.start === next.start &&
    last.end === next.end
  )
    return;
  place = next;

  // The first place, or the same tab at a new size.
  if (!last || last.name === next.name || isStill) {
    left.jump(next.start);
    right.jump(next.end);
    lift.jump(0);
    isTravelling = false;
    if (!last) listeners.forEach((listener) => listener());
    return;
  }

  isTravelling = true;
  const land = () => {
    if (
      !isTravelling ||
      Math.abs(left.get() - next.start) > NEARLY_THERE ||
      Math.abs(right.get() - next.end) > NEARLY_THERE
    )
      return;
    isTravelling = false;
    animate(lift, 0, DROP);
  };
  const goesRight = next.end > right.get();
  // A spring carries on from its current speed if it is already moving.
  animate(lift, 1, LIFT);
  animate(left, next.start, {
    ...(goesRight ? BACK_EDGE : FRONT_EDGE),
    onUpdate: land,
  });
  animate(right, next.end, {
    ...(goesRight ? FRONT_EDGE : BACK_EDGE),
    onUpdate: land,
  });
}

/** Lifts a little under the finger, until it's let go. */
export function press() {
  if (!isTravelling) animate(lift, 0.55, LIFT);
  const release = () => {
    removeEventListener("pointerup", release);
    removeEventListener("pointercancel", release);
    if (!isTravelling) animate(lift, 0, DROP);
  };
  addEventListener("pointerup", release);
  addEventListener("pointercancel", release);
}
