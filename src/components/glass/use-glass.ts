import { useReducedMotion } from "motion/react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
} from "react";
import type { Glass } from "./glass";

/** Keeps the glass on the chosen tab. The tabs have their name in `data-tab`. */
export function useGlass<Bar extends HTMLElement>(
  glass: Glass,
  chosen: string,
) {
  const barRef = useRef<Bar>(null);
  const isStill = useReducedMotion() ?? false;
  // Until the tabs are measured, the chosen one is coloured in by itself.
  const hasGlass = useSyncExternalStore(
    glass.onPlaced,
    glass.isPlaced,
    () => false,
  );

  const flowTo = useCallback(
    (name: string) => {
      const bar = barRef.current;
      const tab = bar?.querySelector<HTMLElement>(`[data-tab="${name}"]`);
      // Some tabs are hidden on some screens.
      if (!bar || !tab?.offsetWidth) return;
      const start = tab.offsetLeft;
      glass.barWidth.set(bar.offsetWidth);
      glass.moveTo({ name, start, end: start + tab.offsetWidth }, isStill);
    },
    [glass, isStill],
  );

  useLayoutEffect(() => flowTo(chosen), [chosen, flowTo]);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    // The font or the window can change the size of the tabs.
    let width = bar.offsetWidth;
    const observer = new ResizeObserver(() => {
      if (bar.offsetWidth === width) return;
      width = bar.offsetWidth;
      flowTo(chosen);
    });
    observer.observe(bar);
    return () => observer.disconnect();
  }, [chosen, flowTo]);

  return { barRef, hasGlass, isStill, flowTo };
}
