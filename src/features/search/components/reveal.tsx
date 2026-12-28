import type { ReactNode } from "react";

/** How everything in the search box moves when it changes shape. */
export const glideClass = "transition-all duration-450 ease-glide";

interface RevealProps {
  isShown: boolean;
  /** Its size and the gap before it, for each state. */
  shownClass: string;
  hiddenClass: string;
  children: ReactNode;
}

/**
 * Makes room for its content while it fades in, and gives the room back while
 * it fades out. What is around it moves along, because the size is real.
 */
export function Reveal({
  isShown,
  shownClass,
  hiddenClass,
  children,
}: RevealProps) {
  return (
    <div
      inert={!isShown}
      className={`grid min-w-0 ${glideClass} ${
        isShown ? shownClass : `opacity-0 ${hiddenClass}`
      }`}
    >
      {/* Menus open past the edge, so this only clips while it is hidden. */}
      <div className={`min-h-0 min-w-0 ${isShown ? "" : "overflow-clip"}`}>
        {children}
      </div>
    </div>
  );
}
