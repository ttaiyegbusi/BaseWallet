"use client";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants,
} from "motion/react";
import type { ReactNode } from "react";
import { panelCard } from "@/components/panel";

/** Springs turn around smoothly when the card is pressed again mid-way. */
const ROOM: Variants = {
  closed: {
    height: 0,
    transition: { type: "spring", visualDuration: 0.36, bounce: 0 },
  },
  open: {
    height: "auto",
    transition: { type: "spring", visualDuration: 0.42, bounce: 0 },
  },
};

/** Arrives once there is room for it, and is gone before the room is. */
const CONTENT: Variants = {
  closed: {
    opacity: 0,
    y: -10,
    transition: {
      y: { type: "spring", visualDuration: 0.36, bounce: 0 },
      opacity: { duration: 0.18, ease: "easeOut" },
    },
  },
  open: {
    opacity: 1,
    y: 0,
    transition: {
      y: { type: "spring", visualDuration: 0.46, bounce: 0 },
      opacity: { duration: 0.32, delay: 0.06, ease: "easeOut" },
    },
  },
};

const ROOM_AT_ONCE: Variants = {
  closed: { height: 0, transition: { duration: 0 } },
  open: { height: "auto", transition: { duration: 0 } },
};

interface OfferDetailsProps {
  id: string;
  isOpen: boolean;
  children: ReactNode;
}

/** The white card that grows out of a flight and folds back into it. */
export function OfferDetails({ id, isOpen, children }: OfferDetailsProps) {
  const reduceMotion = useReducedMotion();

  return (
    <AnimatePresence initial={false}>
      {isOpen && (
        <motion.div
          id={id}
          variants={reduceMotion ? ROOM_AT_ONCE : ROOM}
          initial="closed"
          animate="open"
          exit="closed"
          className="overflow-clip"
        >
          {/* As tall as the room, so its round corners show the whole way. */}
          <div className="h-full pt-0.5">
            <div className={`${panelCard} h-full overflow-clip`}>
              <motion.div
                variants={reduceMotion ? undefined : CONTENT}
                className="p-3"
              >
                {children}
              </motion.div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
