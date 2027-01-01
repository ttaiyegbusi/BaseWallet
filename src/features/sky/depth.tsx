"use client";

import {
  motion,
  type MotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
} from "react";

/** Slow to start and slow to settle, as if the scene had weight. */
const DRIFT = { stiffness: 55, damping: 18, mass: 1 };
/** Up and down moves less than side to side, as the scene is wide. */
const VERTICAL = 0.45;

/** Where the mouse is, from -1 to 1 across and down the window. */
interface Pointer {
  x: MotionValue<number>;
  y: MotionValue<number>;
}

const PointerContext = createContext<Pointer | null>(null);

/** Follows the mouse for the layers inside. Touch leaves the scene at rest. */
export function DepthScene({ children }: { children: ReactNode }) {
  const isStill = useReducedMotion();
  const x = useSpring(0, DRIFT);
  const y = useSpring(0, DRIFT);

  useEffect(() => {
    if (isStill) return;
    const rest = () => {
      x.set(0);
      y.set(0);
    };
    const follow = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      x.set((event.clientX / innerWidth) * 2 - 1);
      y.set((event.clientY / innerHeight) * 2 - 1);
    };
    const { documentElement } = document;
    addEventListener("pointermove", follow, { passive: true });
    documentElement.addEventListener("pointerleave", rest);
    return () => {
      removeEventListener("pointermove", follow);
      documentElement.removeEventListener("pointerleave", rest);
      rest();
    };
  }, [isStill, x, y]);

  const pointer = useMemo(() => ({ x, y }), [x, y]);
  return <PointerContext value={pointer}>{children}</PointerContext>;
}

interface LayerProps {
  /** The most it moves, in pixels. What is nearer moves more. */
  depth: number;
  children: ReactNode;
}

/** A part of the scene that moves against the mouse. */
export function Layer({ depth, children }: LayerProps) {
  const pointer = useContext(PointerContext);
  if (!pointer) throw new Error("Layer needs a DepthScene around it");
  const x = useTransform(pointer.x, (value) => -value * depth);
  const y = useTransform(pointer.y, (value) => -value * depth * VERTICAL);
  return (
    <motion.div style={{ x, y }} className="absolute inset-0">
      {children}
    </motion.div>
  );
}
