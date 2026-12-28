"use client";

import { motion, useReducedMotion } from "motion/react";
import { type ReactNode, useState } from "react";

const NO_ROOM = { height: 0, opacity: 0 };
const ITS_ROOM = { height: "auto", opacity: 1 };

/**
 * Moves like the fields do, for flights that come and go. Goes directly
 * inside AnimatePresence.
 */
export function SlidingRow({ children }: { children: ReactNode }) {
  const [isMoving, setIsMoving] = useState(false);
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={NO_ROOM}
      animate={ITS_ROOM}
      exit={NO_ROOM}
      transition={{
        duration: reduceMotion ? 0 : 0.45,
        ease: [0.32, 0.72, 0, 1],
      }}
      onAnimationStart={() => setIsMoving(true)}
      onAnimationComplete={() => setIsMoving(false)}
      // Menus open past the edge, so this only clips on the move.
      className={isMoving ? "overflow-clip" : ""}
    >
      {children}
    </motion.div>
  );
}
