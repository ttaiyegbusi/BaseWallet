"use client";

import { Check, Download, Smartphone, X } from "lucide-react";
import {
  animate,
  type AnimationPlaybackControls,
  motion,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import Link from "next/link";
import {
  type CSSProperties,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
} from "react";
import { Dialog } from "@/components/modal";
import { PASS_HEIGHT, PASS_WIDTH } from "../pass-shape";
import { type BoardingPass, shortNames, tripTitle } from "../passes";
import type { Passport } from "../passport";
import { savePass } from "../save-pass";
import { useTilt } from "../use-tilt";
import { FlightList, FlightStepper } from "./flight-list";
import { type DeckMove, PassDeck } from "./pass-deck";
import { PAGE_HEIGHT, PAGE_WIDTH, PassportBook } from "./passport-book";

const GLIDE = [0.32, 0.72, 0, 1] as const;

/** Each line of the page comes in a little after the one before. */
const arriving = (order: number) => ({
  initial: { opacity: 0, y: 18, filter: "blur(6px)" },
  shown: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.8, delay: order * 0.09, ease: GLIDE },
  },
});

interface PassStageProps {
  /** For each flight, then for each traveller. */
  passes: BoardingPass[][];
  /** Of one traveller, to become the passes. Null shows the passes at once. */
  passport: Passport | null;
  onClose: () => void;
}

/**
 * Covers the page after paying: a passport closes, goes up into a printer made
 * of light and comes back as a boarding pass.
 */
export function PassStage({ passes, passport, onClose }: PassStageProps) {
  const titleId = useId();
  const isStill = useReducedMotion() ?? false;
  const isPlayed = passport !== null && !isStill;
  const [isReady, setIsReady] = useState(!isPlayed);
  const [hasPassport, setHasPassport] = useState(isPlayed);
  const [flight, setFlight] = useState(0);
  const [traveller, setTraveller] = useState(0);
  /** The person that the stack is turning to, shown as chosen at once. */
  const [nextTraveller, setNextTraveller] = useState(0);
  const latestTraveller = useRef(0);
  const [saved, setSaved] = useState<"saving" | "saved" | "failed" | null>(
    null,
  );
  const pass = passes[flight][traveller];
  const group = passes[flight];
  const names = shortNames(group.map((each) => each.traveller));
  /** Flights are in the deck, or the travellers when there is one flight. */
  const hasFlights = passes.length > 1;
  const deck = hasFlights ? passes.map((each) => each[traveller]) : group;
  const inFront = hasFlights ? flight : traveller;
  const chosenPerson = hasFlights ? nextTraveller : traveller;
  const [lastMove, setLastMove] = useState<DeckMove | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const bookSpaceRef = useRef<HTMLDivElement>(null);
  const bookRef = useRef<HTMLDivElement>(null);
  const standRef = useRef<HTMLDivElement>(null);
  const clipRef = useRef<HTMLDivElement>(null);
  const feedRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const passRef = useRef<HTMLDivElement>(null);
  const namesRef = useRef<HTMLDivElement>(null);

  const turn = useMotionValue(0);
  /** Turns every pass at once, where the other only turns the front one. */
  const stackTurn = useMotionValue(0);
  const sweep = useMotionValue(0);
  const closed = useMotionValue(0);
  const stamped = useMotionValue(0);
  const glint = useMotionValue(-1);
  const spread = useMotionValue(isPlayed ? 0 : 1);
  const { allowMoving, ...tilt } = useTilt(passRef, isReady && !isStill);

  // The page behind stays where it is.
  useEffect(() => {
    const { style } = document.documentElement;
    const before = style.overflow;
    style.overflow = "hidden";
    return () => {
      style.overflow = before;
    };
  }, []);

  const skipRef = useRef<() => void>(undefined);

  const play = useEffectEvent((isStopped: () => boolean) => {
    const running: AnimationPlaybackControls[] = [];
    const run = (...controls: AnimationPlaybackControls[]) => {
      running.push(...controls);
      return Promise.all(controls);
    };
    const stop = () => running.forEach((controls) => controls.stop());
    const wait = (seconds: number) => run(animate(0, 1, { duration: seconds }));
    let isSkipped = false;
    const isOver = () => isStopped() || isSkipped;

    const [backdrop, space, book, stand, clip, feed, slot] = [
      backdropRef,
      bookSpaceRef,
      bookRef,
      standRef,
      clipRef,
      feedRef,
      slotRef,
    ].map(({ current }) => current);

    async function closeAndPrint() {
      if (!backdrop || !space || !book) return;
      if (!stand || !clip || !feed || !slot) return;

      const { innerWidth, innerHeight } = window;
      const place = stand.getBoundingClientRect();
      // It all happens in the middle, then the pass moves to its own place.
      const toMiddle = innerWidth / 2 - (place.x + place.width / 2);
      const lineY = place.y;
      const openScale = Math.min(
        1.12,
        (innerWidth - 24) / (PAGE_WIDTH * 2),
        (innerHeight * 0.72) / PAGE_HEIGHT,
      );
      // Closed, it is a little narrower than the printer and the pass.
      const closedScale = (place.width * 0.86) / PAGE_WIDTH;
      const closedHeight = PAGE_HEIGHT * closedScale;
      // The cover ends up to the right of the spine.
      const closedX = (-PAGE_WIDTH / 2) * closedScale;
      const bookY = (centre: number) => centre - innerHeight / 2;

      // How everything starts.
      run(
        animate(stand, { x: toMiddle }, { duration: 0 }),
        animate(
          feed,
          { y: "-103%", rotateX: -16, opacity: 0 },
          { duration: 0 },
        ),
        animate(slot, { scaleX: 0, opacity: 0 }, { duration: 0 }),
      );
      clip.style.clipPath = "inset(0 -40% -40% -40%)";

      // The passport floats in, open, while the page goes dark.
      run(
        animate(backdrop, { opacity: [0, 1] }, { duration: 0.9, ease: GLIDE }),
        animate(
          book,
          { opacity: [0, 1] },
          { duration: 0.35, delay: 0.12, ease: "easeOut" },
        ),
        animate(
          book,
          {
            y: [110, 0],
            scale: [openScale * 0.84, openScale],
            rotateX: [30, 7],
            rotateZ: [-5, -1.5],
          },
          { duration: 1.25, ease: GLIDE },
        ),
      );
      run(
        animate(stamped, 1, {
          duration: 0.34,
          delay: 0.72,
          ease: [0.5, 0, 0.2, 1],
        }),
      );
      await wait(1.65);
      if (isOver()) return;

      // It closes, comes to the middle, and turns to show its gold edges.
      run(
        animate(closed, 1, { duration: 1.1, ease: [0.55, 0.05, 0.2, 1] }),
        animate(
          book,
          {
            x: closedX,
            scale: closedScale,
            rotateX: 7,
            rotateZ: 1.5,
            rotateY: -27,
          },
          { duration: 1.35, ease: [0.5, 0, 0.15, 1] },
        ),
        animate(glint, 1, {
          duration: 1.1,
          delay: 0.65,
          ease: [0.3, 0, 0.3, 1],
        }),
        animate(
          slot,
          { scaleX: 1, opacity: 1 },
          { duration: 0.9, delay: 0.85, ease: GLIDE },
        ),
      );
      await wait(1.5);
      if (isOver()) return;

      // It turns to face us on its way up, and into the line of light.
      space.style.clipPath = `inset(${lineY}px 0 0 0)`;
      run(
        animate(
          slot,
          { scaleY: [1, 1, 2.1, 1.25] },
          { duration: 1.25, times: [0, 0.35, 0.7, 1] },
        ),
      );
      await run(
        animate(
          book,
          { y: bookY(lineY - closedHeight / 2 - 4) },
          { duration: 1.05, ease: [0.7, 0, 0.7, 0.9] },
        ),
        animate(
          book,
          { rotateX: 0, rotateY: 0, rotateZ: 0 },
          { duration: 0.75, ease: [0.45, 0, 0.2, 1] },
        ),
      );
      if (isOver()) return;
      setHasPassport(false);

      // And out comes the pass, bending towards us as it is fed through.
      run(
        animate(sweep, [-0.75, 0.3], { duration: 1.8, ease: "easeOut" }),
        animate(
          feed,
          { y: "0%", rotateX: 0, opacity: [1, 1] },
          { duration: 1.7, ease: [0.3, 0.05, 0.12, 1] },
        ),
      );
      // The last of it is so slow that the next move can already start.
      await wait(1.35);
      if (isOver()) return;

      // The line lets go. The pass swings free and moves to its place.
      clip.style.clipPath = "";
      run(
        animate(
          slot,
          { scaleX: 0, opacity: 0 },
          { duration: 0.6, ease: [0.5, 0, 0.3, 1] },
        ),
        animate(turn, [0, -16, 0], {
          duration: 1.5,
          times: [0, 0.3, 1],
          ease: [0.4, 0, 0.15, 1],
        }),
        animate(spread, 1, {
          type: "spring",
          visualDuration: 0.9,
          bounce: 0.1,
          delay: 0.55,
        }),
        animate(sweep, 0, { duration: 1.5, ease: [0.4, 0, 0.15, 1] }),
        animate(
          stand,
          { x: 0 },
          { duration: 1.15, delay: 0.1, ease: [0.5, 0, 0.1, 1] },
        ),
      );
      // The text waits until the pass is nearly there.
      await wait(0.85);
      if (!isOver()) setIsReady(true);
    }

    /** Goes to the end at once, softly. */
    skipRef.current = () => {
      if (isOver()) return;
      isSkipped = true;
      stop();
      const soft = { duration: 0.45, ease: "easeOut" } as const;
      if (backdrop) run(animate(backdrop, { opacity: 1 }, soft));
      if (clip) clip.style.clipPath = "";
      if (feed)
        run(
          animate(feed, { y: "0%", rotateX: 0, opacity: 1 }, { duration: 0 }),
        );
      if (stand) {
        run(
          animate(stand, { x: 0 }, { duration: 0 }),
          animate(stand, { opacity: [0, 1] }, soft),
        );
      }
      turn.jump(0);
      sweep.jump(0);
      spread.jump(1);
      setHasPassport(false);
      setIsReady(true);
    };

    if (isPlayed) void closeAndPrint();
    return stop;
  });

  // The dialog is open by now, so the pass has a place to measure.
  useEffect(() => {
    let isOver = false;
    const stop = play(() => isOver);
    return () => {
      isOver = true;
      stop();
    };
  }, []);

  useEffect(() => {
    if (isReady) titleRef.current?.focus({ preventScroll: true });
  }, [isReady]);

  // On phones the names are in one line that scrolls. A swipe can change the
  // person too, so the chosen name has to come into view by itself.
  useEffect(() => {
    const row = namesRef.current;
    const name = row?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (!row || !name) return;
    row.scrollTo({
      left: name.offsetLeft + (name.offsetWidth - row.clientWidth) / 2,
      behavior: isStill ? "auto" : "smooth",
    });
  }, [chosenPerson, isStill]);

  /** Brings another pass of the deck to the front. */
  function choose(next: number, direction: 1 | -1 = next > inFront ? 1 : -1) {
    if (next === inFront) return;
    setLastMove({ from: inFront, to: next, direction });
    (hasFlights ? setFlight : setTraveller)(next);
    setSaved(null);
  }

  /** Turns the stack over to another person. The same flight stays in front. */
  async function turnTo(next: number) {
    latestTraveller.current = next;
    setNextTraveller(next);
    const direction = next > traveller ? 1 : -1;
    const change = () => {
      setTraveller(next);
      setSaved(null);
    };
    if (isStill) {
      change();
      return;
    }
    await animate(stackTurn, 90 * direction, {
      duration: 0.26,
      ease: [0.45, 0, 0.9, 0.55],
    });
    // Another name was pressed in the meantime.
    if (next !== latestTraveller.current) return;
    change();
    stackTurn.jump(-90 * direction);
    animate(stackTurn, 0, {
      type: "spring",
      visualDuration: 0.6,
      bounce: 0.18,
    });
  }

  async function save() {
    const layers =
      passRef.current?.querySelectorAll<SVGSVGElement>("[data-pass-layer]");
    if (!layers) return;
    setSaved("saving");
    try {
      const name = `boarding-pass-${pass.from.code}-${pass.to.code}-${pass.sequence}`;
      const isSaved = await savePass(layers, name.toLowerCase());
      setSaved(isSaved ? "saved" : null);
    } catch {
      setSaved("failed");
    }
  }

  async function leave() {
    if (rootRef.current && !isStill) {
      await animate(rootRef.current, { opacity: 0 }, { duration: 0.3 });
    }
    onClose();
  }

  const state = isReady ? "shown" : "initial";

  return (
    <Dialog
      titleId={titleId}
      onClose={onClose}
      className="m-0! h-dvh max-h-none! w-screen max-w-none! overflow-hidden rounded-none! bg-transparent text-sm shadow-none! backdrop:bg-transparent"
    >
      <div ref={rootRef} className="relative h-full text-white">
        <div ref={backdropRef} className="pass-backdrop absolute inset-0" />

        <div className="absolute inset-0 overflow-x-hidden overflow-y-auto overscroll-contain">
          <div className="mx-auto grid min-h-full max-w-[960px] grid-cols-1 content-center justify-items-center gap-y-5 px-5 py-6 max-lg:overflow-x-clip lg:grid-cols-[1fr_auto] lg:justify-items-start lg:gap-x-24 lg:gap-y-7">
            <motion.div
              initial={isPlayed ? "initial" : false}
              animate={state}
              className="w-full max-w-[333px] pr-10 lg:max-w-none lg:self-end lg:pr-0"
            >
              <motion.h2
                variants={arriving(0)}
                ref={titleRef}
                id={titleId}
                tabIndex={-1}
                className="text-[26px] leading-8 font-semibold tracking-[-0.02em] text-balance outline-none lg:text-[46px] lg:leading-[52px]"
              >
                {tripTitle(passes)}
              </motion.h2>
              <motion.p
                variants={arriving(1.3)}
                className="mt-1 text-white/75 lg:mt-2 lg:text-base"
              >
                {passes.flat().length === 1
                  ? "Your boarding pass is ready."
                  : `Your ${passes.flat().length} boarding passes are ready.`}
              </motion.p>
            </motion.div>

            {/* Above the list, so that a pass swings out in front of it. */}
            <div
              ref={standRef}
              style={
                {
                  aspectRatio: `${PASS_WIDTH} / ${PASS_HEIGHT}`,
                  // On phones it leaves room for the title and the buttons.
                  "--ratio": PASS_WIDTH / PASS_HEIGHT,
                  "--below": hasFlights && group.length > 1 ? "394px" : "342px",
                } as CSSProperties
              }
              className="relative w-[min(333px,84vw,max(270px,calc((100dvh-var(--below))*var(--ratio))))] perspective-[1300px] max-lg:mt-6 lg:z-10 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-9 lg:w-[min(360px,calc((100dvh-150px)*var(--ratio)))]"
            >
              <div
                aria-hidden="true"
                className="pass-halo pointer-events-none absolute -inset-x-[55%] -inset-y-[20%]"
              />
              <div
                ref={clipRef}
                className="relative size-full perspective-[1300px]"
              >
                <div ref={feedRef} className="relative size-full origin-top">
                  <motion.div
                    style={{ rotateY: stackTurn }}
                    className="relative size-full"
                  >
                    {" "}
                    <PassDeck
                      passes={deck}
                      front={inFront}
                      lastMove={lastMove}
                      onChoose={choose}
                      tilt={tilt}
                      turn={turn}
                      sweep={sweep}
                      spread={spread}
                      isStill={isStill}
                      frontRef={passRef}
                    />
                  </motion.div>
                </div>
              </div>
              {!isReady && (
                <div
                  ref={slotRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-x-[9%] top-0 opacity-0"
                >
                  <div className="pass-slot-glow absolute inset-x-0 -top-14 h-28" />
                  <div className="pass-slot absolute inset-x-0 -top-[2px] h-1" />
                </div>
              )}
            </div>

            <motion.div
              initial={isPlayed ? "initial" : false}
              animate={state}
              inert={!isReady}
              className="flex w-full max-w-[400px] flex-col items-center gap-4 lg:items-start lg:gap-5 lg:self-start"
            >
              {group.length > 1 && (
                <motion.div
                  variants={arriving(2.6)}
                  role="group"
                  ref={namesRef}
                  aria-label="Travellers"
                  className="relative flex gap-1.5 max-lg:w-[calc(100%+40px)] max-lg:shrink-0 max-lg:[scrollbar-width:none] max-lg:gap-1 max-lg:overflow-x-auto max-lg:px-5 max-lg:before:m-auto max-lg:after:m-auto lg:flex-wrap"
                >
                  {group.map(({ id, traveller: name }, index) => (
                    <button
                      key={id}
                      type="button"
                      aria-label={name}
                      aria-pressed={index === chosenPerson}
                      onClick={() => {
                        if (index === chosenPerson) return;
                        if (hasFlights) void turnTo(index);
                        else choose(index);
                      }}
                      className={`h-9 shrink-0 rounded-full px-2.5 font-medium transition-colors duration-300 lg:px-3.5 ${
                        index === chosenPerson
                          ? "bg-white text-brand-text"
                          : "bg-white/14 text-white hover:bg-white/24"
                      }`}
                    >
                      {names[index]}
                    </button>
                  ))}
                </motion.div>
              )}
              {hasFlights && (
                <motion.div variants={arriving(3.9)} className="w-full">
                  <div className="w-full max-lg:hidden">
                    <FlightList
                      passes={deck}
                      chosen={flight}
                      onChoose={choose}
                    />
                  </div>
                  <div className="flex w-full justify-center lg:hidden">
                    <FlightStepper
                      passes={deck}
                      chosen={flight}
                      onChoose={choose}
                    />
                  </div>
                </motion.div>
              )}
              <motion.div
                variants={arriving(5.2)}
                className="flex gap-2 font-medium lg:mt-2"
              >
                <button
                  type="button"
                  disabled={saved === "saving"}
                  onClick={save}
                  className="flex h-11 items-center gap-2 rounded-full bg-white px-5 text-brand-text"
                >
                  {saved === "saved" ? (
                    <Check aria-hidden="true" className="size-4" />
                  ) : (
                    <Download aria-hidden="true" className="size-4" />
                  )}
                  {saved === "saved" ? "Saved" : "Save pass"}
                </button>
                <Link
                  href="/"
                  className="flex h-11 items-center rounded-full bg-white/18 px-5 transition-colors hover:bg-white/28"
                >
                  Done
                </Link>
                {allowMoving && !isStill && (
                  <button
                    type="button"
                    aria-label="Tilt with my phone"
                    onClick={allowMoving}
                    className="flex size-11 items-center justify-center rounded-full bg-white/18"
                  >
                    <Smartphone aria-hidden="true" className="size-5" />
                  </button>
                )}
              </motion.div>
              <motion.p
                variants={arriving(6.2)}
                role="status"
                className="text-center text-[13px] text-balance text-white/70 lg:text-left"
              >
                {saved === "failed"
                  ? "The pass couldn't be saved. Please try again."
                  : "Checkout isn't connected yet. Nothing has been booked or charged."}
              </motion.p>
            </motion.div>
          </div>
          <motion.button
            type="button"
            aria-label="Close"
            initial={isPlayed ? "initial" : false}
            animate={state}
            variants={arriving(3)}
            onClick={leave}
            className="absolute top-4 right-4 flex size-10 items-center justify-center rounded-full bg-white/18 transition-colors hover:bg-white/30 lg:top-6 lg:right-6"
          >
            <X aria-hidden="true" className="size-5" />
          </motion.button>
        </div>

        {hasPassport && passport && (
          <div
            ref={bookSpaceRef}
            className="pointer-events-none absolute inset-0 z-10 overflow-hidden perspective-[1500px]"
          >
            <PassportBook
              ref={bookRef}
              passport={passport}
              closed={closed}
              stamped={stamped}
              glint={glint}
            />
          </div>
        )}
        {!isReady && (
          <button
            type="button"
            aria-label="Skip the animation"
            onClick={() => skipRef.current?.()}
            className="absolute inset-0 z-10 cursor-default outline-none"
          />
        )}
      </div>
    </Dialog>
  );
}
