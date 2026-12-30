"use client";

import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from "motion/react";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import {
  CANVAS_SIZE,
  createRingLight,
  RING_RADIUS,
  RING_WIDTH,
} from "./ring-light";
import { RingMotion } from "./ring-motion";

/** How far before its step the light changes the number, as it slows down. */
const EARLY = 0.14;
/** Time for the light to dissolve into the ring, before anything else. */
const FINISH_MS = 1700;
/** A frame after a pause, such as another tab, doesn't count in full. */
const LONGEST_FRAME = 1 / 20;

/** Comes into focus as the one before goes out of it. */
const FOCUS = {
  initial: { opacity: 0, y: 7, scale: 0.86, filter: "blur(6px)" },
  animate: { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" },
  exit: { opacity: 0, y: -7, scale: 0.86, filter: "blur(6px)" },
  transition: { type: "spring", visualDuration: 0.42, bounce: 0 },
} as const;
const AT_ONCE = { transition: { duration: 0 } } as const;

interface ChecklistRingProps {
  /** Steps that are done. The light travels there. */
  done: number;
  total: number;
  /** The step the light has reached, which the number shows. */
  count: number;
  onCount: (count: number) => void;
  /** The circle has closed, and its light has spread evenly. */
  onFull: () => void;
}

/** A circle of light around a number. It flows on with every step. */
export function ChecklistRing({
  done,
  total,
  count,
  onCount,
  onFull,
}: ChecklistRingProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [motionState] = useState(() => new RingMotion(count / total));
  const [isLit, setIsLit] = useState(false);
  // On phones the checklist can be behind the chat, and waits to be seen.
  const isSeen = useInView(ref);
  const isStill = useReducedMotion();
  const isFull = count === total;

  const advance = useEffectEvent((seconds: number) => {
    if (isStill) motionState.jump(done / total);
    else motionState.step(done / total, seconds);
    const reached = Math.floor(motionState.position * total + EARLY);
    if (Math.min(done, reached) !== count) onCount(Math.min(done, reached));
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!isSeen || !canvas) return;
    // Without it, the plain circle below does the same job.
    const draw = createRingLight(canvas);
    let last = performance.now();
    let frame = requestAnimationFrame(function next(now) {
      advance(Math.min(LONGEST_FRAME, Math.max(0, now - last) / 1000));
      last = now;
      setIsLit(draw?.(motionState.look()) ?? false);
      frame = requestAnimationFrame(next);
    });
    return () => cancelAnimationFrame(frame);
  }, [isSeen, motionState]);

  useEffect(() => {
    if (!isFull) return;
    const timer = setTimeout(onFull, isStill ? 0 : FINISH_MS);
    return () => clearTimeout(timer);
  }, [isFull, isStill, onFull]);

  const change = isStill ? AT_ONCE : FOCUS;

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className="relative flex size-16 shrink-0 items-center justify-center text-[15px] font-medium"
    >
      {!isLit && (
        <svg
          viewBox="-32 -32 64 64"
          strokeWidth={RING_WIDTH}
          className="absolute inset-0 -rotate-90 fill-none"
        >
          <circle r={RING_RADIUS} className="stroke-brand-soft" />
          <circle
            r={RING_RADIUS}
            pathLength={1}
            strokeDasharray={`${count / total} 1`}
            className="stroke-brand transition-[stroke-dasharray] duration-700 ease-glide"
          />
        </svg>
      )}
      <canvas
        ref={canvasRef}
        style={{ width: CANVAS_SIZE, height: CANVAS_SIZE }}
        className="pointer-events-none absolute top-1/2 left-1/2 max-w-none -translate-1/2"
      />

      <AnimatePresence mode="popLayout" initial={false}>
        {isFull ? (
          <motion.svg
            key="full"
            viewBox="0 0 24 24"
            {...change}
            className="size-7 fill-none stroke-brand stroke-[2.25]"
          >
            <motion.path
              d="m5.5 12.5 4.2 4.2 8.8-9.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: isStill ? 1 : 0 }}
              animate={{ pathLength: 1 }}
              transition={{
                duration: 0.6,
                delay: 0.12,
                ease: [0.4, 0, 0.1, 1],
              }}
            />
          </motion.svg>
        ) : (
          <motion.span key="number" {...change} className="flex tabular-nums">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={count} {...change} className="inline-block">
                {count}
              </motion.span>
            </AnimatePresence>
            <span className="text-muted">/{total}</span>
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
