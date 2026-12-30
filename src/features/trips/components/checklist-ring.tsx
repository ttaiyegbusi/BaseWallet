"use client";

import { Check } from "lucide-react";
import {
  animate,
  AnimatePresence,
  motion,
  MotionConfig,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { useEffect, useRef, useState } from "react";

const RADIUS = 25;
const LENGTH = 2 * Math.PI * RADIUS;
/** How much of the circle the bright trail behind the light takes up. */
const TRAIL = 1 / 6;
/** How far before its step the light changes the number, as it slows down. */
const EARLY = 0.1;
/** Time for the last shine, before anything else happens. */
const FINISH_MS = 1300;

/** Only lets the line itself show, four of the 56 pixels wide. */
const onLine =
  "absolute inset-0 rounded-full [mask:radial-gradient(closest-side,transparent_calc(100%-5px),#000_calc(100%-5px)_calc(100%-1px),transparent_calc(100%-1px))]";

interface ChecklistRingProps {
  /** Steps that are done. The light travels there. */
  done: number;
  total: number;
  /** The step the light has reached, which the number shows. */
  count: number;
  onCount: (count: number) => void;
  /** The circle has closed and had its last shine. */
  onFull: () => void;
}

/** A line around a number, with a light at its end that moves it along. */
export function ChecklistRing({
  done,
  total,
  count,
  onCount,
  onFull,
}: ChecklistRingProps) {
  const ref = useRef<HTMLSpanElement>(null);
  // On phones the checklist can be behind the chat, and waits to be seen.
  const isSeen = useInView(ref);
  const isStill = useReducedMotion();
  const [isMoving, setIsMoving] = useState(false);
  const isFull = count === total;

  const progress = useMotionValue(count / total);
  const offset = useTransform(progress, (value) => LENGTH * (1 - value));
  const angle = useTransform(progress, (value) => value * 360);
  const lineOpacity = useTransform(progress, [0, 0.01], [0, 1]);
  // The trail never reaches back past the start.
  const trailOpacity = useTransform(progress, [0, TRAIL], [0, 1]);

  useEffect(() => {
    const target = done / total;
    const steps = Math.abs(target - progress.get()) * total;
    if (!isSeen || steps === 0) return;
    const travel = animate(progress, target, {
      duration: isStill ? 0 : 0.7 + 0.35 * steps,
      ease: [0.45, 0, 0.15, 1],
      onPlay: () => setIsMoving(true),
      onComplete: () => setIsMoving(false),
    });
    return () => travel.stop();
  }, [done, total, isSeen, isStill, progress]);

  useMotionValueEvent(progress, "change", (value) => {
    const reached = Math.min(done, Math.floor(value * total + EARLY));
    if (reached !== count) onCount(reached);
  });

  // A shake too small to look like something went wrong.
  const lastCount = useRef(count);
  useEffect(() => {
    if (lastCount.current === count) return;
    lastCount.current = count;
    if (isStill || !ref.current) return;
    animate(
      ref.current,
      { x: [0, -1.5, 1.5, -1, 0.5, 0], scale: [1, 1.06, 1] },
      { duration: 0.36, ease: "easeOut" },
    );
  }, [count, isStill]);

  useEffect(() => {
    if (!isFull) return;
    const timer = setTimeout(onFull, isStill ? 0 : FINISH_MS);
    return () => clearTimeout(timer);
  }, [isFull, isStill, onFull]);

  return (
    <MotionConfig reducedMotion="user">
      <span
        ref={ref}
        aria-hidden="true"
        className="relative flex size-14 shrink-0 items-center justify-center text-sm font-medium"
      >
        <svg
          viewBox="0 0 56 56"
          className="absolute inset-0 -rotate-90 fill-none stroke-[4]"
        >
          <circle cx="28" cy="28" r={RADIUS} className="stroke-brand-soft" />
          <motion.circle
            cx="28"
            cy="28"
            r={RADIUS}
            strokeDasharray={LENGTH}
            strokeLinecap="round"
            style={{ strokeDashoffset: offset, opacity: lineOpacity }}
            className="stroke-brand"
          />
        </svg>

        {/* Everything in here turns with the end of the line. */}
        <motion.span style={{ rotate: angle }} className="absolute inset-0">
          <motion.span
            style={{ opacity: trailOpacity }}
            className="absolute inset-0"
          >
            <span
              className={`${onLine} bg-[conic-gradient(transparent_300deg,#d9ecff)] transition-opacity duration-500 ${isMoving ? "" : isFull ? "opacity-0" : "opacity-35"}`}
            />
          </motion.span>
          <motion.span
            style={{ opacity: lineOpacity }}
            className="absolute top-[3px] left-1/2"
          >
            <span
              className={`absolute transition duration-500 ease-glide ${isFull && !isMoving ? "scale-0 opacity-0" : isMoving ? "scale-125" : ""}`}
            >
              <span
                className={`absolute -top-3 -left-3 size-6 rounded-full bg-[radial-gradient(closest-side,rgb(61_136_246/0.75),rgb(61_136_246/0.28)_45%,transparent)] ${isMoving ? "" : "animate-glow motion-reduce:animate-none"}`}
              />
              <svg
                viewBox="0 0 16 16"
                className="absolute -top-2 -left-2 size-4 fill-white drop-shadow-[0_0_2px_rgb(255_255_255/0.9)]"
              >
                <path d="M8 0c.5 4.7 1.3 6.5 2.6 7.2C11.7 7.7 13.5 7.9 16 8c-4.7.5-6.5 1.3-7.2 2.6C8.3 11.7 8.1 13.5 8 16c-.5-4.7-1.3-6.5-2.6-7.2C4.3 8.3 2.5 8.1 0 8c4.7-.5 6.5-1.3 7.2-2.6C7.7 4.3 7.9 2.5 8 0Z" />
              </svg>
            </span>
          </motion.span>
        </motion.span>

        {isFull && !isMoving && !isStill && (
          <motion.span
            initial={{ rotate: 0, opacity: 0 }}
            animate={{ rotate: 400, opacity: [0, 1, 1, 0] }}
            transition={{ duration: 0.95, ease: [0.45, 0, 0.3, 1] }}
            className={`${onLine} bg-[conic-gradient(transparent_230deg,#fff_350deg,transparent)]`}
          />
        )}

        <AnimatePresence mode="popLayout" initial={false}>
          {isFull ? (
            <motion.span
              key="full"
              initial={{ scale: 0.3, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", visualDuration: 0.4, bounce: 0.45 }}
            >
              <Check className="size-6 stroke-[2.5] text-brand" />
            </motion.span>
          ) : (
            <motion.span
              key="number"
              exit={{ y: -12, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="flex tabular-nums"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={count}
                  initial={{ y: 12, scale: 1.6, opacity: 0 }}
                  animate={{ y: 0, scale: 1, opacity: 1 }}
                  exit={{
                    y: -14,
                    opacity: 0,
                    transition: { duration: 0.18 },
                  }}
                  transition={{
                    type: "spring",
                    visualDuration: 0.38,
                    bounce: 0.45,
                  }}
                  className="inline-block"
                >
                  {count}
                </motion.span>
              </AnimatePresence>
              <span className="text-muted">/{total}</span>
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </MotionConfig>
  );
}
