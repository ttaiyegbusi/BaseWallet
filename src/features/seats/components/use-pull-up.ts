import {
  animate,
  type PanInfo,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import {
  type MouseEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { settle } from "./motion";

/** How far ahead, in seconds, a flick is assumed to carry on. */
const FLICK_SECONDS = 0.15;

/** Past the ends of its range, the panel gives less the further it is pulled. */
function withResistance(height: number, max: number): number {
  const give = (distance: number) => 40 * (1 - Math.exp(-distance / 120));
  if (height < 0) return -give(-height);
  if (height > max) return max + give(height - max);
  return height;
}

/**
 * A panel that opens upwards. It follows the finger or mouse while dragged,
 * then springs open or closed. Clicking the handle does the same.
 */
export function usePullUp() {
  const [isOpen, setIsOpen] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const dragStart = useRef(0);
  const wasDragged = useRef(false);
  const shouldReduceMotion = useReducedMotion();

  /** Goes below zero when a closed panel is pulled down. */
  const pull = useMotionValue(0);
  const height = useTransform(pull, (value) => Math.max(0, value));
  const y = useTransform(pull, (value) => Math.max(0, -value));

  const fullHeight = () => contentRef.current?.offsetHeight ?? 0;

  const moveTo = useCallback(
    (open: boolean, { velocity = 0, delay = 0 } = {}) => {
      setIsOpen(open);
      const target = open ? (contentRef.current?.offsetHeight ?? 0) : 0;
      if (shouldReduceMotion) pull.jump(target);
      else animate(pull, target, { ...settle, velocity, delay });
    },
    [pull, shouldReduceMotion],
  );

  // Keeps an open panel the right height when its content or the window changes.
  useEffect(() => {
    const content = contentRef.current;
    if (!isOpen || !content) return;
    let lastHeight = content.offsetHeight;
    const observer = new ResizeObserver(() => {
      if (content.offsetHeight === lastHeight) return;
      lastHeight = content.offsetHeight;
      pull.jump(lastHeight);
    });
    observer.observe(content);
    return () => observer.disconnect();
  }, [isOpen, pull]);

  return {
    isOpen,
    contentRef,
    height,
    y,
    moveTo,
    handleProps: {
      onPointerDown: () => {
        wasDragged.current = false;
      },
      onPanStart: () => {
        wasDragged.current = true;
        pull.stop();
        dragStart.current = pull.get();
      },
      onPan: (_event: PointerEvent, info: PanInfo) => {
        pull.set(
          withResistance(dragStart.current - info.offset.y, fullHeight()),
        );
      },
      onPanEnd: (_event: PointerEvent, info: PanInfo) => {
        const velocity = -info.velocity.y;
        const landing = pull.get() + velocity * FLICK_SECONDS;
        moveTo(landing > fullHeight() / 2, { velocity });
      },
      onClick: (event: MouseEvent) => {
        // The browser also sends a click at the end of a drag. Clicks from the
        // keyboard have a detail of 0 and always count.
        if (event.detail === 0 || !wasDragged.current) moveTo(!isOpen);
      },
    },
  };
}
