import { useLayoutEffect } from "react";
import { flushSync } from "react-dom";
import type { StepMove } from "@/features/booking/steps/step-path";
import { setPlayBack } from "./back-button";
import "./move.css";

/** move.css says how each one looks. */
type Move = "to-chat" | "to-start" | "to-plan" | "to-map";

/** The screen stands still until the next page is here, so it can't wait long. */
const LONGEST_WAIT_MS = 1000;

let current: ViewTransition | null = null;
let arrive: (() => void) | null = null;

/** Plays a move while the page changes. Just changes it in older browsers. */
function play(move: Move | StepMove, change: () => void | Promise<void>) {
  if (!document.startViewTransition) {
    void change();
    return;
  }
  const { dataset } = document.documentElement;
  const isStill = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Without a name in move.css, the browser only fades.
  dataset.move = isStill ? "fade" : move;
  const transition = document.startViewTransition(change);
  current = transition;
  // Skipped moves are fine, as the page has still changed.
  transition.ready.catch(() => {});
  const end = () => {
    if (current !== transition) return;
    current = null;
    delete dataset.move;
  };
  transition.finished.then(end, end);
}

/** Changes what's on the page. */
export function moveWithin(move: Move, change: () => void) {
  play(move, () => flushSync(change));
}

/**
 * Goes to a page that calls `useArrival`. `onArrive` runs when that page is
 * there but not on the screen yet.
 */
export function moveToPage(
  move: Move | StepMove,
  navigate: () => void,
  onArrive?: () => void,
) {
  play(move, async () => {
    const arrived = new Promise<boolean>((resolve) => {
      arrive = () => resolve(true);
      setTimeout(() => resolve(false), LONGEST_WAIT_MS);
    });
    navigate();
    if (!(await arrived)) current?.skipTransition();
    arrive = null;
    onArrive?.();
  });
}

/** Tells the move that its page is on the screen. */
export function useArrival() {
  useLayoutEffect(() => arrive?.(), []);
}

/** Waits for the move on the screen, if there is one. */
export async function moveEnd() {
  await current?.finished.catch(() => {});
}

/** Plays the way back to a first page for the browser's own back button. */
export function useMoveBack(path: string) {
  useLayoutEffect(() => {
    setPlayBack((goBack) => moveToPage("to-start", goBack), path);
    return () => setPlayBack(null);
  }, [path]);
}
