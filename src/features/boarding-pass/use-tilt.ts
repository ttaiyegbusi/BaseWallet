import { useAnimationFrame, useMotionValue, useSpring } from "motion/react";
import { type RefObject, useEffect, useRef, useState } from "react";

const MAX_TILT = 13;
/** How far a phone turns, in degrees, to tilt the pass all the way. */
const PHONE_RANGE = 26;
const SPRING = { stiffness: 110, damping: 17, mass: 0.9 };

const limit = (value: number) => Math.min(1, Math.max(-1, value));

/** iPhones only tell a page how they move after the user has agreed. */
interface AskingEvent {
  requestPermission?: () => Promise<PermissionState>;
}
const askToMove = (): AskingEvent["requestPermission"] =>
  typeof DeviceOrientationEvent === "undefined"
    ? undefined
    : (DeviceOrientationEvent as unknown as AskingEvent).requestPermission;

/**
 * Tilts something towards the mouse, a finger or the way a phone is held, with
 * a light that moves over it. It sways a little by itself until then.
 */
export function useTilt(ref: RefObject<HTMLElement | null>, isOn: boolean) {
  const [canAsk, setCanAsk] = useState(
    () => askToMove() !== undefined && matchMedia("(pointer: coarse)").matches,
  );
  const [isAllowed, setIsAllowed] = useState(false);
  /** From -1 to 1, left to right and top to bottom. */
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const smoothX = useSpring(x, SPRING);
  const smoothY = useSpring(y, SPRING);
  const lastInput = useRef(-Infinity);

  useAnimationFrame((time) => {
    if (!isOn || performance.now() - lastInput.current < 2500) return;
    x.set(0.42 * Math.sin(time / 1700));
    y.set(0.3 * Math.sin(time / 2300 + 1));
  });

  useEffect(() => {
    if (!isOn) return;

    function onMove(event: PointerEvent) {
      const box = ref.current?.getBoundingClientRect();
      if (!box) return;
      // A finger has to be on the pass, a mouse can be anywhere.
      if (event.pointerType !== "mouse" && event.target instanceof Node) {
        if (!ref.current?.contains(event.target)) return;
      }
      lastInput.current = performance.now();
      const reach = event.pointerType === "mouse" ? 1.1 : 0.5;
      x.set(
        limit((event.clientX - box.x - box.width / 2) / (box.width * reach)),
      );
      y.set(
        limit((event.clientY - box.y - box.height / 2) / (box.height * reach)),
      );
    }

    let rest: { beta: number; gamma: number } | null = null;
    function onTurn({ beta, gamma }: DeviceOrientationEvent) {
      if (beta === null || gamma === null) return;
      setCanAsk(false);
      rest ??= { beta, gamma };
      const turnX = gamma - rest.gamma;
      const turnY = beta - rest.beta;
      // However the phone is held, that slowly becomes the middle.
      rest.gamma += turnX * 0.012;
      rest.beta += turnY * 0.012;
      if (Math.abs(turnX) + Math.abs(turnY) < 1.2) return;
      lastInput.current = performance.now();
      x.set(limit(turnX / PHONE_RANGE));
      y.set(limit(turnY / PHONE_RANGE));
    }

    window.addEventListener("pointermove", onMove);
    window.addEventListener("deviceorientation", onTurn);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("deviceorientation", onTurn);
    };
    // Listen again once it is allowed, as Safari ignores the first time.
  }, [isOn, isAllowed, ref, x, y]);

  /** Has to be called from a tap. */
  async function allowMoving() {
    setCanAsk(false);
    const answer = await askToMove()?.().catch(() => "denied");
    setIsAllowed(answer === "granted");
  }

  return {
    x: smoothX,
    y: smoothY,
    maxTilt: MAX_TILT,
    /** Undefined when there is nothing to ask. */
    allowMoving: canAsk ? allowMoving : undefined,
  };
}

export type Tilt = Pick<ReturnType<typeof useTilt>, "x" | "y" | "maxTilt">;
