import { type RefObject, useLayoutEffect, useRef } from "react";

/** Smallest space left between the card and the sides of the map. */
const MARGIN = 8;

/**
 * Moves the page when a card is too tall for the space on either side of its
 * seat. Uses the card's place in the page, since it may still be growing.
 */
export function scrollIntoRoom(card: HTMLElement, pill: HTMLElement | null) {
  const seat = card.parentElement?.getBoundingClientRect();
  if (!seat) return;
  const top = seat.top + card.offsetTop;
  const bottom = top + card.offsetHeight;
  const floor = pill?.getBoundingClientRect().top ?? window.innerHeight;
  const below = bottom + MARGIN - floor;
  const above = top - MARGIN;
  // The top matters most, because that is where the card is read from.
  const distance = above < 0 ? above : Math.min(Math.max(below, 0), above);
  if (distance === 0) return;
  const isCalm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollBy({ top: distance, behavior: isCalm ? "instant" : "smooth" });
}

/**
 * Keeps a floating card next to its seat, which must be its parent. The card
 * starts `offset` from the seat's left edge and is pushed back inside the map
 * when it would stick out. `data-side` turns to "top" when the pill, or the
 * end of the screen, leaves no room below.
 */
export function useBesideSeat<T extends HTMLElement>(
  pillRef: RefObject<HTMLElement | null>,
  offset = 0,
) {
  const ref = useRef<T>(null);

  useLayoutEffect(() => {
    function place() {
      const card = ref.current;
      const seat = card?.parentElement?.getBoundingClientRect();
      const map = card?.closest("section")?.getBoundingClientRect();
      if (!card || !seat || !map) return;

      const furthestLeft = map.left + MARGIN;
      const furthestRight = map.right - MARGIN - card.offsetWidth;
      const left = Math.max(
        furthestLeft,
        Math.min(seat.left + offset, furthestRight),
      );
      card.style.left = `${left - seat.left}px`;

      const floor =
        pillRef.current?.getBoundingClientRect().top ?? window.innerHeight;
      const roomBelow = floor - seat.bottom;
      const needed = card.offsetHeight + 2 * MARGIN;
      card.dataset.side =
        roomBelow < needed && seat.top > roomBelow ? "top" : "bottom";
    }

    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [pillRef, offset]);

  return ref;
}
