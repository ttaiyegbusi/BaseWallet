import type { MotionProps, Transition } from "motion/react";

/** Quick with a slight settle, like switching tabs on a phone. */
export const glide: Transition = {
  type: "spring",
  visualDuration: 0.38,
  bounce: 0.16,
};

/** A traveller's initials fall into their seat, and lift out of it. */
export const dropIn = {
  initial: {
    y: -44,
    scale: 1.45,
    opacity: 0,
    borderRadius: "20px",
    boxShadow: "0 18px 22px rgb(15 19 31 / 0.28)",
  },
  animate: {
    y: 0,
    scale: 1,
    opacity: 1,
    borderRadius: "10px",
    boxShadow: "0 0 0 rgb(15 19 31 / 0)",
  },
  exit: {
    y: -16,
    scale: 1.15,
    opacity: 0,
    transition: { duration: 0.22, ease: "easeIn" },
  },
  transition: {
    type: "spring",
    visualDuration: 0.42,
    bounce: 0.34,
    opacity: { duration: 0.14 },
    boxShadow: { duration: 0.36, ease: "easeIn" },
  },
} satisfies MotionProps;

/** Spreads out from the seat as the initials touch it. */
export const landingRing = {
  initial: { opacity: 0, scale: 0.9 },
  animate: { opacity: [0, 0.55, 0], scale: [0.9, 1.1, 1.75] },
  exit: { opacity: 0, transition: { duration: 0 } },
  transition: { duration: 0.65, delay: 0.26, times: [0, 0.2, 1] },
} satisfies MotionProps;

/** Used when the pill is let go. It carries on at the speed of the finger. */
export const settle = {
  type: "spring",
  stiffness: 340,
  damping: 32,
  mass: 0.9,
} as const;
