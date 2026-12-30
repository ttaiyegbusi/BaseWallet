import {
  motion,
  useMotionTemplate,
  useMotionValueEvent,
  useTransform,
} from "motion/react";
import { type ReactNode, useId, useRef, useState } from "react";
import { left, lift, right } from "./glass";
import { HEIGHT, lensMaps, RADIUS } from "./lens";

/** How much larger the glass is when lifted, and what is seen through it. */
const LIFTED_SIZE = 0.36;
const LIFTED_ZOOM = 0.12;
/** The furthest the edge bends, in pixels. The map reaches half each way. */
const BEND = 16;

/** Only Chrome and its relatives bend pages well with these filters. */
function canBend() {
  return "userAgentData" in navigator;
}

interface GlassPillProps {
  /** The tabs again, in the colour they have under the glass. */
  children: ReactNode;
}

/**
 * The highlight behind the chosen tab, which turns to glass when it moves. It
 * covers the real tabs with a copy of them, and bends and magnifies the copy.
 */
export function GlassPill({ children }: GlassPillProps) {
  const filterId = useId();
  // The glass is only ever drawn in the browser.
  const [maps] = useState(() => (canBend() ? lensMaps() : undefined));
  const lensRef = useRef<HTMLDivElement>(null);
  const middleRef = useRef<SVGFEImageElement>(null);
  const rightEndRef = useRef<SVGFEImageElement>(null);
  const bendRef = useRef<SVGFEDisplacementMapElement>(null);

  const width = useTransform(() => Math.max(HEIGHT, right.get() - left.get()));
  // It gets thinner as it stretches and thicker as it bunches up, like water.
  const scaleX = useTransform(() => 1 + lift.get() * 0.1);
  const scaleY = useTransform(() => {
    const speed = Math.abs(right.getVelocity() + left.getVelocity()) / 2;
    return 1 + lift.get() * (LIFTED_SIZE - Math.min(0.16, speed / 7000));
  });
  // The copy stays in place behind the glass, apart from the zoom.
  const zoom = useTransform(() => 1 + lift.get() * LIFTED_ZOOM);
  const copyScaleX = useTransform(() => zoom.get() / scaleX.get());
  const copyScaleY = useTransform(() => zoom.get() / scaleY.get());
  const copyLeft = useTransform(() => -left.get());
  const middle = useTransform(() => left.get() + width.get() / 2);
  const copyOrigin = useMotionTemplate`${middle}px 50%`;
  const tint = useTransform(() => 1 - Math.min(1, Math.max(0, lift.get())));
  const shine = useTransform(() => Math.min(1, Math.max(0, lift.get())));

  function bend() {
    const amount = Math.max(0, lift.get());
    if (!maps || !lensRef.current) return;
    // Without the filter, resting text stays perfectly sharp.
    lensRef.current.style.filter = amount > 0.01 ? `url("#${filterId}")` : "";
    const end = width.get() - RADIUS;
    middleRef.current?.setAttribute("width", String(end - RADIUS + 1));
    rightEndRef.current?.setAttribute("x", String(end));
    bendRef.current?.setAttribute("scale", String(amount * BEND));
  }
  useMotionValueEvent(lift, "change", bend);
  useMotionValueEvent(width, "change", bend);

  return (
    <motion.div
      aria-hidden="true"
      inert
      style={{ left, width, scaleX, scaleY, height: HEIGHT }}
      className="pointer-events-none absolute top-1 z-10"
    >
      <motion.div
        style={{ opacity: shine }}
        className="glass-shadow absolute inset-0 rounded-full"
      />
      <div className="absolute inset-0 overflow-clip rounded-full">
        <div
          ref={lensRef}
          className="absolute inset-0 overflow-clip bg-tab-bar"
        >
          <motion.div
            style={{ opacity: tint }}
            className="absolute inset-0 bg-tab-chosen"
          />
          <motion.div
            style={{
              left: copyLeft,
              scaleX: copyScaleX,
              scaleY: copyScaleY,
              transformOrigin: copyOrigin,
            }}
            className="absolute -top-1 w-max"
          >
            {children}
          </motion.div>
        </div>
      </div>
      <motion.div
        style={{ opacity: shine }}
        className="glass-shine absolute inset-0 rounded-full"
      />
      {maps && (
        <svg className="absolute size-0">
          <filter
            id={filterId}
            x="0"
            y="0"
            width="1"
            height="1"
            colorInterpolationFilters="sRGB"
          >
            <feImage
              href={maps.leftEnd}
              x="0"
              y="0"
              width={RADIUS}
              height={HEIGHT}
              preserveAspectRatio="none"
              result="left-end"
            />
            <feImage
              ref={middleRef}
              href={maps.middle}
              x={RADIUS - 0.5}
              y="0"
              width="1"
              height={HEIGHT}
              preserveAspectRatio="none"
              result="middle"
            />
            <feImage
              ref={rightEndRef}
              href={maps.rightEnd}
              x="0"
              y="0"
              width={RADIUS}
              height={HEIGHT}
              preserveAspectRatio="none"
              result="right-end"
            />
            <feMerge result="map">
              <feMergeNode in="middle" />
              <feMergeNode in="left-end" />
              <feMergeNode in="right-end" />
            </feMerge>
            <feDisplacementMap
              ref={bendRef}
              in="SourceGraphic"
              in2="map"
              scale="0"
              xChannelSelector="R"
              yChannelSelector="G"
            />
            {/* Bent letters have jagged edges without it. */}
            <feGaussianBlur stdDeviation="0.3" />
          </filter>
        </svg>
      )}
    </motion.div>
  );
}
