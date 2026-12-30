"use client";

import { Loader } from "lucide-react";
import { animate } from "motion/react";
import { useEffect, useRef, useState } from "react";

/**
 * How long the blue line takes when the flights are quicker. Sample flights
 * load at once. With real airline data, lower this to follow the real wait.
 */
const FILL_SECONDS = 2;
/** The last part of the line waits until the flights are here. */
const WAITS_AT = 0.9;

const scale = (part: number) => `scaleX(${part})`;

interface SearchProgressProps {
  label?: string;
  /** The flights are here, so the line can reach the end. */
  isReady: boolean;
  /** Called when the line is full and this card has made way. */
  onDone: () => void;
}

/** What is being looked for, with a blue line that fills up. */
export function SearchProgress({
  label = "Searching for trips",
  isReady,
  onDone,
}: SearchProgressProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const [isWaiting, setIsWaiting] = useState(false);

  useEffect(() => {
    const filling = animate(
      lineRef.current!,
      { transform: [scale(0), scale(WAITS_AT)] },
      {
        duration: FILL_SECONDS * WAITS_AT,
        ease: "linear",
        onComplete: () => setIsWaiting(true),
      },
    );
    return () => filling.stop();
  }, []);

  useEffect(() => {
    if (!isWaiting || !isReady) return;
    let isCancelled = false;
    const isStill = matchMedia("(prefers-reduced-motion: reduce)").matches;

    async function finish() {
      await animate(
        lineRef.current!,
        { transform: scale(1) },
        { duration: FILL_SECONDS * (1 - WAITS_AT), ease: "linear" },
      );
      if (isCancelled) return;
      // The shapes slide up to where the real flights will be.
      await animate(
        cardRef.current!,
        { height: 0, opacity: 0 },
        { duration: isStill ? 0 : 0.3, ease: [0.32, 0.72, 0, 1] },
      );
      if (!isCancelled) onDone();
    }

    void finish();
    return () => {
      isCancelled = true;
    };
  }, [isWaiting, isReady, onDone]);

  return (
    <div ref={cardRef} className="overflow-hidden">
      <div className="pt-3">
        <div className="relative flex h-11 items-center gap-2 overflow-hidden rounded-xl bg-white px-3.5 text-sm text-body">
          <Loader
            aria-hidden="true"
            className="size-4 animate-spin text-muted [animation-duration:1.5s]"
          />
          <p role="status">{label}</p>
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-1 bg-line"
          >
            <div
              ref={lineRef}
              style={{ transform: scale(0) }}
              className="h-full origin-left rounded-r-full bg-brand"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
