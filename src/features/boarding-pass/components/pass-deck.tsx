import {
  animate,
  motion,
  type MotionValue,
  useMotionValue,
  useTransform,
} from "motion/react";
import {
  type PointerEvent,
  type Ref,
  useEffectEvent,
  useLayoutEffect,
  useRef,
} from "react";
import type { BoardingPass } from "../passes";
import type { Tilt } from "../use-tilt";
import { TiltingPass } from "./tilting-pass";

/**
 * How far each pass peeks out above the one before it, in percent of its height
 * so that none of its print shows, and how much smaller it is.
 */
const PEEK = 3.7;
const SHRINK = 0.06;
/** Only this many can be seen behind the front one. */
const SHOWN_BEHIND = 2;
/** How far to the side a pass goes before it slips behind, in widths. */
const REACH = 0.86;
const MOVE_SECONDS = 0.78;
const SETTLE = { type: "spring", visualDuration: 0.6, bounce: 0.14 } as const;

/** The last change of pass. It goes forwards or backwards through the deck. */
export interface DeckMove {
  /** Null when the pass before it was of another traveller. */
  from: number | null;
  to: number;
  direction: 1 | -1;
}

/** The pass of another traveller that was in front, on its way out. */
export interface LeavingPass {
  pass: BoardingPass;
  direction: 1 | -1;
}

interface PassDeckProps {
  passes: BoardingPass[];
  front: number;
  lastMove: DeckMove | null;
  leaving: LeavingPass[];
  /** A leaving pass is out of sight, behind the others. */
  onLeft: (pass: BoardingPass) => void;
  onChoose: (index: number, direction?: 1 | -1) => void;
  tilt: Tilt;
  turn: MotionValue<number>;
  sweep: MotionValue<number>;
  /** 0 keeps the others hidden right behind the front one, 1 shows them. */
  spread: MotionValue<number>;
  isStill: boolean;
  frontRef: Ref<HTMLDivElement>;
}

/** Passes in a stack. The front one can be swiped away to either side. */
export function PassDeck({
  passes,
  front,
  lastMove,
  leaving,
  onLeft,
  onChoose,
  ...shared
}: PassDeckProps) {
  /** From 0 to 1, how far the front pass has been pulled to the left. */
  const pull = useMotionValue(0);
  const count = passes.length;

  // The passes have read it by now, as their effects run first.
  useLayoutEffect(() => pull.jump(0), [front, pull]);

  /** Where a pass starts when the deck of another traveller comes in. */
  function startOf(depth: number) {
    if (lastMove?.from !== null) return depth;
    if (lastMove.direction === 1) return Math.min(depth + 1, count - 1);
    return depth === 0 ? count - 1 : depth;
  }

  return (
    // All in one list, so that a pass is the same one before and after it leaves.
    [
      ...passes.map((pass, index) => {
        const depth = (index - front + count) % count;
        return (
          <DeckPass
            key={pass.id}
            pass={pass}
            depth={depth}
            start={startOf(depth)}
            count={count}
            role={
              lastMove?.direction === 1 && lastMove.from === index
                ? "leaves"
                : lastMove?.direction === -1 && lastMove.to === index
                  ? "enters"
                  : "follows"
            }
            pull={pull}
            onSwipe={(direction) =>
              onChoose((front + direction + count) % count, direction)
            }
            onPress={() => onChoose(index, 1)}
            {...shared}
          />
        );
      }),
      // Forwards it goes round to the back. Backwards it gets covered.
      ...leaving.map(({ pass, direction }) => (
        <DeckPass
          key={pass.id}
          pass={pass}
          depth={direction === 1 ? count - 1 : 1}
          start={0}
          count={count}
          role={direction === 1 ? "leaves" : "follows"}
          onLeft={() => onLeft(pass)}
          pull={pull}
          {...shared}
        />
      )),
    ]
  );
}

interface DeckPassProps extends Pick<
  PassDeckProps,
  "tilt" | "turn" | "sweep" | "spread" | "isStill" | "frontRef"
> {
  pass: BoardingPass;
  /** 0 is in front. */
  depth: number;
  /** The depth that it comes from when it is new. */
  start: number;
  count: number;
  /** Goes round the side to the back, comes from there, or only moves up. */
  role: "leaves" | "enters" | "follows";
  pull: MotionValue<number>;
  onSwipe?: (direction: 1 | -1) => void;
  onPress?: () => void;
  /** Only for a pass that is not in the deck any more. */
  onLeft?: () => void;
}

function DeckPass({
  pass,
  depth,
  start: firstDepth,
  count,
  role,
  pull,
  onSwipe,
  onPress,
  onLeft,
  tilt,
  turn,
  sweep,
  spread,
  isStill,
  frontRef,
}: DeckPassProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  /** The depth, on its way from one to the next. */
  const place = useMotionValue(firstDepth);
  /** In widths of the pass. */
  const side = useMotionValue(0);
  const order = useMotionValue(count - firstDepth);
  const shownDepth = useRef(firstDepth);
  const isFront = depth === 0;
  const isLeaving = onLeft !== undefined;
  const onSettled = useEffectEvent(() => onLeft?.());

  useLayoutEffect(() => {
    const before = shownDepth.current;
    if (before === depth && place.get() === depth) return;
    shownDepth.current = depth;
    // One that leaves ends up under the last of the deck, in the same place.
    const settledOrder = isLeaving && role === "leaves" ? 0 : count - depth;
    if (isStill) {
      place.jump(depth);
      order.jump(settledOrder);
      return;
    }

    if (role === "follows") {
      order.jump(settledOrder);
      // Carries on from where the swipe had already brought it.
      place.jump(Math.max(0, place.get() - pull.get()));
      const controls = [
        animate(place, depth, { ...SETTLE, onComplete: onSettled }),
        animate(side, 0, SETTLE),
      ];
      return () => controls.forEach((control) => control.stop());
    }

    // One smooth swing out to the left and back in, changing places halfway.
    const startPlace = place.get();
    const pulled = Math.min(0.999, Math.abs(side.get()) / REACH);
    const start = role === "leaves" ? Math.asin(pulled) / Math.PI : 0;
    const startSide = role === "leaves" ? 0 : side.get();
    const towards = role === "leaves" && side.get() > 0 ? 1 : -1;
    order.jump(role === "leaves" ? count + 1 : count - before);
    const control = animate(start, 1, {
      duration: MOVE_SECONDS * (1 - start * 0.6),
      ease: [0.38, 0.02, 0.18, 1],
      onUpdate(progress) {
        side.set(
          towards * REACH * Math.sin(Math.PI * progress) +
            startSide * (1 - progress),
        );
        const eased = progress * progress * (3 - 2 * progress);
        place.set(startPlace + (depth - startPlace) * eased);
        if (progress > 0.5) {
          order.set(role === "leaves" ? settledOrder : count + 1);
        }
      },
      onComplete() {
        order.set(settledOrder);
        onSettled();
      },
    });
    return () => control.stop();
  }, [depth, count, role, isLeaving, isStill, order, place, pull, side]);

  /** What it looks like now, with the pull of the front pass taken in. */
  const seen = useTransform(() =>
    Math.max(0, place.get() - (shownDepth.current > 0 ? pull.get() : 0)),
  );
  /** The ones further back wait, unseen, in the last place that shows. */
  const step = useTransform(
    () => Math.min(SHOWN_BEHIND, seen.get()) * spread.get(),
  );
  const nearness = useTransform(() => Math.max(0, 1 - seen.get()));
  const x = useTransform(() => {
    return `calc(${side.get() * 100}% + ${tilt.x.get() * -5 * step.get()}px)`;
  });
  const y = useTransform(
    () => `calc(${-step.get() * PEEK}% - ${Math.abs(side.get()) * 6}px)`,
  );
  const scale = useTransform(() => 1 - step.get() * SHRINK);
  const rotateZ = useTransform(() => side.get() * 7);
  const opacity = useTransform(() => {
    const isHidden = spread.get() === 0 && seen.get() > 0.01;
    if (isHidden) return 0;
    // Solid for as long as it is out to the side, then it goes once covered.
    const inStack = Math.max(0, SHOWN_BEHIND + 1 - seen.get());
    return Math.min(1, Math.max(inStack, Math.abs(side.get()) * 8));
  });
  const shade = useTransform(() => Math.min(0.4, seen.get() * 0.13));

  const swipe = useRef<{ x: number; time: number; width: number } | null>(null);
  const speed = useRef(0);
  /** Letting go after a swipe counts as a press for the browser. */
  const justSwiped = useRef(false);

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!isFront || count === 1 || event.button !== 0) return;
    const width = boxRef.current?.offsetWidth ?? 1;
    side.stop();
    speed.current = 0;
    justSwiped.current = false;
    swipe.current = {
      x: event.clientX - side.get() * width,
      time: event.timeStamp,
      width,
    };
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const { current } = swipe;
    if (!current) return;
    const moved = (event.clientX - current.x) / current.width;
    // Only hold on once it is clearly a swipe, so that pressing still works.
    if (Math.abs(moved) > 0.015) {
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    const next = moved > 0 ? moved * 0.55 : moved;
    const seconds = (event.timeStamp - current.time) / 1000;
    if (seconds > 0) {
      const now = (next - side.get()) / seconds;
      speed.current = speed.current * 0.6 + now * 0.4;
    }
    current.time = event.timeStamp;
    side.set(next);
    pull.set(Math.min(1, Math.max(0, -next / REACH)));
  }

  function onPointerEnd(event: PointerEvent<HTMLDivElement>) {
    if (!swipe.current) return;
    swipe.current = null;
    const isCancelled = event.type === "pointercancel";
    // Where it would end up if it kept sliding for a moment.
    const heading = side.get() + speed.current * 0.18;
    if (!isCancelled && Math.abs(heading) > 0.28) {
      justSwiped.current = true;
      onSwipe?.(heading < 0 ? 1 : -1);
      return;
    }
    animate(side, 0, { ...SETTLE, velocity: speed.current });
    animate(pull, 0, SETTLE);
  }

  // Drawing a pass takes memory, so the ones that can't come up next are empty.
  const isDrawn =
    depth <= SHOWN_BEHIND + 1 || depth === count - 1 || role !== "follows";

  return (
    <motion.div
      ref={boxRef}
      data-front-pass={isFront || undefined}
      aria-hidden={!isFront}
      onClick={() => {
        if (!isFront && !justSwiped.current) onPress?.();
        justSwiped.current = false;
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      style={{ x, y, scale, rotateZ, opacity, zIndex: order }}
      className={`absolute inset-0 origin-top touch-pan-y will-change-transform select-none perspective-[1300px] ${
        isLeaving ? "pointer-events-none" : ""
      } ${
        isFront
          ? count > 1
            ? "cursor-grab active:cursor-grabbing"
            : ""
          : "cursor-pointer"
      }`}
    >
      <div ref={isFront ? frontRef : undefined} className="absolute inset-0">
        {isDrawn && (
          <TiltingPass
            pass={pass}
            tilt={tilt}
            turn={turn}
            sweep={sweep}
            nearness={nearness}
          />
        )}
      </div>
      <motion.div
        aria-hidden="true"
        style={{ opacity: shade }}
        className="pointer-events-none absolute inset-0 rounded-[26px] bg-[#07193f]"
      />
    </motion.div>
  );
}
