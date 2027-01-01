import { type MotionValue, motion, useTransform } from "motion/react";
import type { Ref } from "react";
import { FOIL_MASK, PAPER_MASK } from "../pass-shape";
import type { BoardingPass } from "../passes";
import type { Tilt } from "../use-tilt";
import { PassPaper, PassPrint } from "./pass-art";
import "./pass.css";

interface TiltingPassProps {
  pass: BoardingPass;
  tilt: Tilt;
  /** How far it is turned over, in degrees. This moves the light too. */
  turn: MotionValue<number>;
  /** Moves the light across by itself. 0 leaves it where the tilt puts it. */
  sweep: MotionValue<number>;
  ref: Ref<HTMLDivElement>;
}

/** The paper with the light on it. */
export function TiltingPass({
  pass,
  tilt: { x, y, maxTilt },
  turn,
  sweep,
  ref,
}: TiltingPassProps) {
  const rotateX = useTransform(() => -y.get() * maxTilt * 0.8);
  const rotateY = useTransform(() => x.get() * maxTilt + turn.get());
  const lightX = useTransform(
    () => 0.5 + x.get() * 0.5 + turn.get() / 120 + sweep.get(),
  );
  const lightY = useTransform(() => 0.5 + y.get() * 0.5);
  const shadowX = useTransform(() => x.get() * -18);
  const shadowY = useTransform(() => 26 - y.get() * 14);
  // Edge on, it has no shadow.
  const shadowScale = useTransform(() =>
    Math.abs(Math.cos((rotateY.get() * Math.PI) / 180)),
  );

  return (
    <div ref={ref} className="relative size-full touch-pan-y select-none">
      <motion.div
        aria-hidden="true"
        style={{ x: shadowX, y: shadowY, scaleX: shadowScale }}
        className="absolute inset-3 rounded-[40px] bg-[#04122f]/55 blur-2xl"
      />
      <motion.div
        style={
          {
            rotateX,
            rotateY,
            "--light-x": lightX,
            "--light-y": lightY,
          } as Record<string, MotionValue<number>>
        }
        className="pass-paper absolute -inset-2 will-change-transform"
      >
        <PassPaper />
        <div
          className="pass-layer pass-foil"
          style={{ maskImage: FOIL_MASK, WebkitMaskImage: FOIL_MASK }}
        />
        <PassPrint pass={pass} />
        <div
          className="pass-layer pass-shine-pearl"
          style={{ maskImage: PAPER_MASK, WebkitMaskImage: PAPER_MASK }}
        />
        <div
          className="pass-layer pass-shine-band"
          style={{ maskImage: PAPER_MASK, WebkitMaskImage: PAPER_MASK }}
        />
      </motion.div>
    </div>
  );
}
