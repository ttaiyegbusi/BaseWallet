import { useAnimationFrame, useMotionValue, useSpring } from "motion/react";
import { type RefObject, useEffect, useState } from "react";

const MAX_TILT = 9;
/** How far a phone turns, in degrees, to tilt the pass all the way. */
const PHONE_RANGE = 24;
/** Heavy and slow to stop, without ever swinging past. */
const FOLLOW = { stiffness: 85, damping: 20, mass: 1.1 };
const LIFT = { stiffness: 130, damping: 22, mass: 1 };
/** The mouse is felt a little before it reaches the pass. */
const MARGIN = 28;

const limit = (value: number) => Math.min(1, Math.max(-1, value));
/** Flattens out near the ends, so the edges of the pass don't feel like a wall. */
const soften = (value: number) => Math.sin((limit(value) * Math.PI) / 2);

/** iPhones only tell a page how they move after the user has agreed. */
interface AskingEvent {
  requestPermission?: () => Promise<PermissionState>;
}
const askToMove = (): AskingEvent["requestPermission"] =>
  typeof DeviceOrientationEvent === "undefined"
    ? undefined
    : (DeviceOrientationEvent as unknown as AskingEvent).requestPermission;

/**
 * Leans something towards the mouse while it is over it, or with the way a
 * phone is held. Only the light moves by itself, never the pass.
 */
export function useTilt(ref: RefObject<HTMLElement | null>, isOn: boolean) {
  const [canAsk, setCanAsk] = useState(
    () => askToMove() !== undefined && matchMedia("(pointer: coarse)").matches,
  );
  const [isAllowed, setIsAllowed] = useState(false);
  /** From -1 to 1, left to right and top to bottom. */
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const over = useMotionValue(0);
  const smoothX = useSpring(x, FOLLOW);
  const smoothY = useSpring(y, FOLLOW);
  const lift = useSpring(over, LIFT);
  const drift = useMotionValue(0);

  useAnimationFrame((time) => {
    // It fades out under the mouse, which then moves the light instead.
    if (isOn) drift.set(0.3 * Math.sin(time / 2600) * (1 - lift.get()));
  });

  useEffect(() => {
    if (!isOn) return;

    function rest() {
      x.set(0);
      y.set(0);
      over.set(0);
    }

    function onMove(event: PointerEvent) {
      const box = ref.current?.getBoundingClientRect();
      if (!box || event.pointerType !== "mouse") return;
      const fromMiddleX = event.clientX - box.x - box.width / 2;
      const fromMiddleY = event.clientY - box.y - box.height / 2;
      const isOver =
        Math.abs(fromMiddleX) < box.width / 2 + MARGIN &&
        Math.abs(fromMiddleY) < box.height / 2 + MARGIN;
      if (!isOver) {
        rest();
        return;
      }
      x.set(soften(fromMiddleX / (box.width / 2)));
      y.set(soften(fromMiddleY / (box.height / 2)));
      over.set(1);
    }

    let held: { beta: number; gamma: number } | null = null;
    function onTurn({ beta, gamma }: DeviceOrientationEvent) {
      if (beta === null || gamma === null) return;
      setCanAsk(false);
      held ??= { beta, gamma };
      const turnX = gamma - held.gamma;
      const turnY = beta - held.beta;
      // However the phone is held, that slowly becomes the middle.
      held.gamma += turnX * 0.01;
      held.beta += turnY * 0.01;
      x.set(soften(turnX / PHONE_RANGE));
      y.set(soften(turnY / PHONE_RANGE));
    }

    window.addEventListener("pointermove", onMove);
    window.addEventListener("deviceorientation", onTurn);
    document.documentElement.addEventListener("pointerleave", rest);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("deviceorientation", onTurn);
      document.documentElement.removeEventListener("pointerleave", rest);
    };
    // Listen again once it is allowed, as Safari ignores the first time.
  }, [isOn, isAllowed, ref, x, y, over]);

  /** Has to be called from a tap. */
  async function allowMoving() {
    setCanAsk(false);
    const answer = await askToMove()?.().catch(() => "denied");
    setIsAllowed(answer === "granted");
  }

  return {
    x: smoothX,
    y: smoothY,
    lift,
    drift,
    maxTilt: MAX_TILT,
    /** Undefined when there is nothing to ask. */
    allowMoving: canAsk ? allowMoving : undefined,
  };
}

export type Tilt = Omit<ReturnType<typeof useTilt>, "allowMoving">;
