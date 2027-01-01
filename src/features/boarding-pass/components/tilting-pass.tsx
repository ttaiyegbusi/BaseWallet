import { type MotionValue, motion, useTransform } from "motion/react";
import { FOIL_MASK, PAPER_MASK, RIM_MASK } from "../pass-shape";
import type { BoardingPass } from "../passes";
import type { Tilt } from "../use-tilt";
import { PassPaper, PassPrint } from "./pass-art";
import "./pass.css";

const masked = (maskImage: string) => ({
  maskImage,
  WebkitMaskImage: maskImage,
});
const percent = (value: number) => `${value * 100}%`;

interface TiltingPassProps {
  pass: BoardingPass;
  tilt: Tilt;
  /** How far it is turned over, in degrees. This moves the light too. */
  turn: MotionValue<number>;
  /** Moves the light across by itself. 0 leaves it where the tilt puts it. */
  sweep: MotionValue<number>;
  /** 1 for the pass in front, and less the further back one is. */
  nearness: MotionValue<number>;
}

/**
 * The paper with the light on it. Everything that moves here only slides, as
 * the graphics card can do that without drawing the pass again.
 */
export function TiltingPass({
  pass,
  tilt: { x, y, lift, drift, maxTilt },
  turn,
  sweep,
  nearness,
}: TiltingPassProps) {
  const rotateX = useTransform(() => -y.get() * maxTilt * nearness.get());
  const rotateY = useTransform(
    () => (x.get() * maxTilt + turn.get()) * nearness.get(),
  );
  const scale = useTransform(() => 1 + 0.022 * lift.get() * nearness.get());

  // From -1 to 1, where the light is.
  const lightX = useTransform(
    () => x.get() + drift.get() + turn.get() / 60 + sweep.get() * 2,
  );
  const foilX = useTransform(() => percent(-0.33 + lightX.get() * 0.3));
  const pearlX = useTransform(() => percent(-0.33 - lightX.get() * 0.3));
  const shineX = useTransform(() => percent(lightX.get() * 0.45));
  const shineY = useTransform(() => percent(y.get() * 0.4));

  const shadowX = useTransform(() => x.get() * -14 * nearness.get());
  const shadowY = useTransform(
    () => 20 + (lift.get() * 12 - y.get() * 8) * nearness.get(),
  );
  // Edge on, it has no shadow.
  const shadowScale = useTransform(() =>
    Math.abs(Math.cos((rotateY.get() * Math.PI) / 180)),
  );
  const farShadow = useTransform(() => 0.35 + 0.5 * lift.get());

  return (
    <>
      <motion.div
        aria-hidden="true"
        style={{ x: shadowX, y: shadowY, scaleX: shadowScale }}
        className="absolute inset-4 rounded-[40px] bg-[#04122f]/45 blur-xl will-change-transform"
      />
      <motion.div
        aria-hidden="true"
        style={{
          x: shadowX,
          y: shadowY,
          scaleX: shadowScale,
          opacity: farShadow,
        }}
        className="absolute inset-x-6 top-16 -bottom-7 rounded-[60px] bg-[#04122f]/60 blur-3xl will-change-transform"
      />
      <motion.div
        style={{ rotateX, rotateY, scale }}
        className="absolute -inset-2 will-change-transform"
      >
        <PassPaper pass={pass} />
        <motion.div
          aria-hidden="true"
          style={{ opacity: nearness }}
          className="absolute inset-0"
        >
          <div className="pass-layer" style={masked(FOIL_MASK)}>
            <motion.div className="pass-foil" style={{ x: foilX }} />
          </div>
          <div className="pass-layer" style={masked(PAPER_MASK)}>
            <motion.div className="pass-pearl" style={{ x: pearlX }} />
            <motion.div
              className="pass-shine"
              style={{ x: shineX, y: shineY }}
            />
          </div>
          <div className="pass-layer" style={masked(RIM_MASK)}>
            <motion.div className="pass-rim" style={{ x: shineX, y: shineY }} />
          </div>
        </motion.div>
        <PassPrint pass={pass} />
      </motion.div>
    </>
  );
}
