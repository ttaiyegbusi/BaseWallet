import {
  motion,
  useMotionTemplate,
  useMotionValueEvent,
  useTransform,
} from "motion/react";
import { type ReactNode, useId, useRef, useState } from "react";
import type { Glass } from "./glass";
import { lensMaps } from "./lens";
import "./glass.css";

/** How many pixels the glass grows when lifted. */
const GROWS_WIDER = 11;
const GROWS_TALLER = 11.5;
/** How many of those it loses at most while it stretches. */
const THINS = 5;
/** How much larger things look through it. */
const LIFTED_ZOOM = 0.12;
/** The furthest the edge bends, in pixels. The map reaches half each way. */
const BEND = 16;

/** Only Chrome and its relatives bend pages well with these filters. */
function canBend() {
  return "userAgentData" in navigator;
}

interface GlassPillProps {
  glass: Glass;
  /** The height of the tabs, and the room around them in the bar. */
  height: number;
  inset: number;
  /** How it looks at rest. */
  restClass: string;
  /** The tabs again, in the colour they have under the glass. */
  children: ReactNode;
}

/**
 * The highlight behind the chosen tab, which turns to glass when it moves. It
 * covers the real tabs with a copy of them, and bends and magnifies the copy.
 */
export function GlassPill({
  glass,
  height,
  inset,
  restClass,
  children,
}: GlassPillProps) {
  const { left, right, lift, barWidth } = glass;
  const radius = height / 2;
  const filterId = useId();
  // The glass is only ever drawn in the browser.
  const [maps] = useState(() => (canBend() ? lensMaps(height) : undefined));
  const lensRef = useRef<HTMLDivElement>(null);
  const middleRef = useRef<SVGFEImageElement>(null);
  const rightEndRef = useRef<SVGFEImageElement>(null);
  const bendRef = useRef<SVGFEDisplacementMapElement>(null);

  const width = useTransform(() => Math.max(height, right.get() - left.get()));
  // It gets thinner as it stretches and thicker as it bunches up, like water.
  const scaleX = useTransform(
    () => 1 + (lift.get() * GROWS_WIDER) / width.get(),
  );
  const scaleY = useTransform(() => {
    const speed = Math.abs(right.getVelocity() + left.getVelocity()) / 2;
    const grows = GROWS_TALLER - Math.min(THINS, speed / 220);
    return 1 + (lift.get() * grows) / height;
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
    const end = width.get() - radius;
    middleRef.current?.setAttribute("width", String(end - radius + 1));
    rightEndRef.current?.setAttribute("x", String(end));
    bendRef.current?.setAttribute("scale", String(amount * BEND));
  }
  useMotionValueEvent(lift, "change", bend);
  useMotionValueEvent(width, "change", bend);

  return (
    <motion.div
      aria-hidden="true"
      inert
      style={{ left, width, scaleX, scaleY, height, top: inset }}
      className="pointer-events-none absolute z-10"
    >
      <motion.div
        style={{ opacity: tint }}
        className={`absolute inset-0 rounded-full ${restClass}`}
      />
      <motion.div
        style={{ opacity: shine }}
        className="glass-shadow absolute inset-0 rounded-full"
      />
      <div className="absolute inset-0 overflow-clip rounded-full">
        <div ref={lensRef} className="tab-bar absolute inset-0 overflow-clip">
          <motion.div
            style={{ opacity: tint }}
            className={`absolute inset-0 ${restClass}`}
          />
          <motion.div
            style={{
              left: copyLeft,
              top: -inset,
              width: barWidth,
              scaleX: copyScaleX,
              scaleY: copyScaleY,
              transformOrigin: copyOrigin,
            }}
            className="absolute"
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
              width={radius}
              height={height}
              preserveAspectRatio="none"
              result="left-end"
            />
            <feImage
              ref={middleRef}
              href={maps.middle}
              x={radius - 0.5}
              y="0"
              width="1"
              height={height}
              preserveAspectRatio="none"
              result="middle"
            />
            <feImage
              ref={rightEndRef}
              href={maps.rightEnd}
              x="0"
              y="0"
              width={radius}
              height={height}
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
