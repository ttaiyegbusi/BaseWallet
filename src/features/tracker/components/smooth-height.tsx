import {
  animate,
  useMotionValue,
  useReducedMotion,
  motion,
} from "motion/react";
import { type ReactNode, useEffect, useRef } from "react";

/** Glides to the height of its content whenever that changes. */
export function SmoothHeight({ children }: { children: ReactNode }) {
  const contentRef = useRef<HTMLDivElement>(null);
  const height = useMotionValue(0);
  const isStill = useReducedMotion();

  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;
    const observer = new ResizeObserver(() => {
      if (isStill) height.jump(content.offsetHeight);
      else
        animate(height, content.offsetHeight, {
          type: "spring",
          visualDuration: 0.42,
          bounce: 0,
        });
    });
    observer.observe(content);
    return () => observer.disconnect();
  }, [height, isStill]);

  return (
    <motion.div style={{ height }} className="overflow-clip">
      <div ref={contentRef}>{children}</div>
    </motion.div>
  );
}
