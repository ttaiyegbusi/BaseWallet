import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

/** How much of the row one press of an arrow slides past. */
const STEP = 0.6;

/**
 * For a row of tabs that may be wider than its space. Keeps the chosen tab in
 * the middle, and says which sides have more. Tabs have their name in
 * `data-tab`.
 */
export function useSlidingRow(chosen: string | number) {
  const rowRef = useRef<HTMLDivElement>(null);
  const isPlaced = useRef(false);
  const isStill = useReducedMotion() ?? false;
  const [hasMore, setHasMore] = useState({ left: false, right: false });

  const measure = useCallback(() => {
    const row = rowRef.current;
    if (!row) return;
    const left = row.scrollLeft > 1;
    const right = row.scrollLeft + row.clientWidth < row.scrollWidth - 1;
    setHasMore((last) =>
      last.left === left && last.right === right ? last : { left, right },
    );
  }, []);

  const showChosen = useCallback(
    (behavior: ScrollBehavior) => {
      const row = rowRef.current;
      const tab = row?.querySelector(`[data-tab="${chosen}"]`);
      if (!row || !tab) return;
      const space = row.getBoundingClientRect();
      const place = tab.getBoundingClientRect();
      const offCentre =
        place.left + place.width / 2 - (space.left + space.width / 2);
      row.scrollBy({ left: offCentre, behavior });
      measure();
    },
    [chosen, measure],
  );

  useEffect(() => {
    // It starts in place, and slides only when the user changes flight.
    showChosen(isPlaced.current && !isStill ? "smooth" : "instant");
    isPlaced.current = true;
  }, [showChosen, isStill]);

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    // The font or the window can change what fits. It also runs at the start,
    // which must not cut a slide short.
    let width = row.clientWidth;
    let fullWidth = row.scrollWidth;
    const observer = new ResizeObserver(() => {
      if (row.clientWidth === width && row.scrollWidth === fullWidth) return;
      width = row.clientWidth;
      fullWidth = row.scrollWidth;
      showChosen("instant");
    });
    observer.observe(row);
    if (row.firstElementChild) observer.observe(row.firstElementChild);
    return () => observer.disconnect();
  }, [showChosen]);

  function slide(direction: 1 | -1) {
    const row = rowRef.current;
    row?.scrollBy({
      left: direction * row.clientWidth * STEP,
      behavior: isStill ? "instant" : "smooth",
    });
  }

  return { rowRef, hasMore, measure, slide };
}
