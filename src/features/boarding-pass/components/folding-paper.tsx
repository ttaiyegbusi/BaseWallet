import type { ReactNode, Ref } from "react";
import { LogoMark } from "@/components/logo";

interface FoldingPaperProps {
  /** Where the real one is on the screen. */
  box: DOMRect;
  /** The whole paper, to move it. */
  ref: Ref<HTMLDivElement>;
  /** The top half, which turns down over the other. */
  flapRef: Ref<HTMLDivElement>;
  /** Darkens the bottom half while the flap is over it. */
  shadeRef: Ref<HTMLDivElement>;
  children: ReactNode;
}

/** A copy of something on the page that can fold in half like paper. */
export function FoldingPaper({
  box,
  ref,
  flapRef,
  shadeRef,
  children,
}: FoldingPaperProps) {
  const half = box.height / 2;
  return (
    <div
      ref={ref}
      aria-hidden="true"
      inert
      style={{
        left: box.left,
        top: box.top,
        width: box.width,
        height: box.height,
      }}
      className="absolute text-ink transform-3d"
    >
      <div
        style={{ height: half }}
        className="absolute inset-x-0 bottom-0 overflow-hidden rounded-b-2xl"
      >
        <div style={{ marginTop: -half }}>{children}</div>
        <div
          ref={shadeRef}
          className="absolute inset-0 bg-linear-to-b from-[#0b2a66]/45 to-[#0b2a66]/10 opacity-0"
        />
      </div>
      <div
        ref={flapRef}
        style={{ height: half }}
        className="absolute inset-x-0 top-0 origin-bottom transform-3d"
      >
        <div className="absolute inset-0 overflow-hidden rounded-t-2xl backface-hidden">
          {children}
        </div>
        {/* The back of the paper. */}
        <div className="absolute inset-0 flex rotate-x-180 items-center justify-center rounded-b-2xl bg-linear-to-b from-[#e9f2fe] to-white text-brand/25 backface-hidden">
          <LogoMark className="h-14 w-10" />
        </div>
      </div>
    </div>
  );
}
