import type { Transition } from "motion/react";

/** Quick with a slight settle, like switching tabs on a phone. */
export const glide: Transition = {
  type: "spring",
  visualDuration: 0.38,
  bounce: 0.16,
};

/** Used when the pill is let go. It carries on at the speed of the finger. */
export const settle = {
  type: "spring",
  stiffness: 340,
  damping: 32,
  mass: 0.9,
} as const;
