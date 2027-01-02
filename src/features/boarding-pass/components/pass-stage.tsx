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
  type ReactNode,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
} from "react";
import { Dialog } from "@/components/modal";
import { PASS_HEIGHT, PASS_WIDTH } from "../pass-shape";
import { type BoardingPass, shortNames, tripTitle } from "../passes";
import { savePass } from "../save-pass";
import { useTilt } from "../use-tilt";
import { FlightList, FlightStepper } from "./flight-list";
import { FoldingPaper } from "./folding-paper";
import { type DeckMove, PassDeck } from "./pass-deck";

const GLIDE = [0.32, 0.72, 0, 1] as const;

/** Each part of the page comes in a little after the one before. */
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
  /** The summary on the page, which folds up. Null shows the pass at once. */
  summary: { box: DOMRect; content: ReactNode } | null;
  onClose: () => void;
}

/**
 * Covers the page after paying: the booking folds up, goes into a line of light
 * and comes back as a boarding pass.
 */
export function PassStage({ passes, summary, onClose }: PassStageProps) {
  const titleId = useId();
  const isStill = useReducedMotion() ?? false;
  const isPlayed = summary !== null && !isStill;
  const [isReady, setIsReady] = useState(!isPlayed);
  const [isFolding, setIsFolding] = useState(isPlayed);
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
  const foldRef = useRef<HTMLDivElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);
  const flapRef = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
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

  const play = useEffectEvent((isOver: () => boolean) => {
    const running: AnimationPlaybackControls[] = [];
    const run = (...controls: AnimationPlaybackControls[]) => {
      running.push(...controls);
      return Promise.all(controls);
    };

    async function foldAndPrint() {
      const [backdrop, fold, paper, flap, shade, stand, clip, feed, slot] = [
        backdropRef,
        foldRef,
        paperRef,
        flapRef,
        shadeRef,
        standRef,
        clipRef,
        feedRef,
        slotRef,
      ].map(({ current }) => current);
      if (!summary || !backdrop || !fold || !paper || !flap || !shade) return;
      if (!stand || !clip || !feed || !slot) return;

      const { box } = summary;
      const place = stand.getBoundingClientRect();
      // It all happens in the middle, then the pass moves to its own place.
      const middle = window.innerWidth / 2;
      const toMiddle = middle - (place.x + place.width / 2);
      const lineY = place.y;
      const paperScale = Math.min(1, (place.width * 0.94) / box.width);
      const foldedHeight = (box.height / 2) * paperScale;
      const paperX = middle - (box.x + box.width / 2);
      const paperY = (centre: number) => centre - (box.y + box.height / 2);

      // How everything starts.
      run(
        animate(stand, { x: toMiddle }, { duration: 0 }),
        animate(feed, { y: "-112%", rotateX: -16 }, { duration: 0 }),
        animate(slot, { scaleX: 0, opacity: 0 }, { duration: 0 }),
      );
      clip.style.clipPath = "inset(0 -40% -40% -40%)";
      fold.style.perspectiveOrigin = `50% ${window.innerHeight * 0.45}px`;

      // The summary lifts off the page while everything else goes dark.
      run(
        animate(backdrop, { opacity: [0, 1] }, { duration: 0.9, ease: GLIDE }),
      );
      run(
        animate(
          paper,
          {
            x: paperX,
            y: paperY(window.innerHeight * 0.5),
            scale: Math.min(1, paperScale * 1.12),
            rotateX: [0, 9, 0],
          },
          { duration: 1, ease: GLIDE },
        ),
      );
      await run(animate(0, 1, { duration: 0.62 }));
      if (isOver()) return;

      // It folds as it rises to the line.
      run(
        animate(
          flap,
          { rotateX: -179.9 },
          { duration: 0.85, ease: [0.45, 0.05, 0.15, 1] },
        ),
        animate(shade, { opacity: [0, 1, 0.6] }, { duration: 0.85 }),
        animate(
          slot,
          { scaleX: 1, opacity: 1 },
          { duration: 0.9, delay: 0.25, ease: GLIDE },
        ),
      );
      run(
        animate(
          paper,
          { y: paperY(lineY + 26), scale: paperScale },
          { duration: 0.95, delay: 0.12, ease: [0.5, 0, 0.15, 1] },
        ),
      );
      await run(animate(0, 1, { duration: 0.86 }));
      if (isOver()) return;

      // In it goes.
      fold.style.clipPath = `inset(${lineY}px 0 0 0)`;
      await run(
        animate(
          paper,
          { y: paperY(lineY - foldedHeight - 4) },
          { duration: 0.5, ease: [0.6, 0, 0.6, 1] },
        ),
        animate(slot, { scaleY: [1, 2.1, 1.25] }, { duration: 0.8 }),
      );
      if (isOver()) return;
      setIsFolding(false);

      // And out comes the pass, bending towards us as it is fed through.
      run(animate(sweep, [-0.75, 0.3], { duration: 2.1, ease: "easeOut" }));
      run(
        animate(
          feed,
          { y: "0%", rotateX: 0 },
          { duration: 2, ease: [0.3, 0.05, 0.12, 1] },
        ),
      );
      // The last of it is so slow that the next move can already start.
      await run(animate(0, 1, { duration: 1.6 }));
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
          bounce: 0.2,
          delay: 0.55,
        }),
        animate(sweep, 0, { duration: 1.5, ease: [0.4, 0, 0.15, 1] }),
        animate(
          stand,
          { x: 0 },
          { duration: 1.15, delay: 0.1, ease: [0.5, 0, 0.1, 1] },
        ),
      );
      await run(animate(0, 1, { duration: 0.55 }));
      if (!isOver()) setIsReady(true);
    }

    if (isPlayed) void foldAndPrint();
    return () => running.forEach((controls) => controls.stop());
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
              variants={arriving(0)}
              className="w-full max-w-[333px] pr-10 lg:max-w-none lg:self-end lg:pr-0"
            >
              <h2
                ref={titleRef}
                id={titleId}
                tabIndex={-1}
                className="text-[26px] leading-8 font-semibold tracking-[-0.02em] text-balance outline-none lg:text-[46px] lg:leading-[52px]"
              >
                {tripTitle(passes)}
              </h2>
              <p className="mt-1 text-white/75 lg:mt-2 lg:text-base">
                {passes.flat().length === 1
                  ? "Your boarding pass is ready."
                  : `Your ${passes.flat().length} boarding passes are ready.`}
              </p>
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
              variants={arriving(1.5)}
              inert={!isReady}
              className="flex w-full max-w-[400px] flex-col items-center gap-4 lg:items-start lg:gap-5 lg:self-start"
            >
              {group.length > 1 && (
                <div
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
                </div>
              )}
              {hasFlights && (
                <>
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
                </>
              )}
              <div className="flex gap-2 font-medium lg:mt-2">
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
              </div>
              <p
                role="status"
                className="text-center text-[13px] text-balance text-white/70 lg:text-left"
              >
                {saved === "failed"
                  ? "The pass couldn't be saved. Please try again."
                  : "Checkout isn't connected yet. Nothing has been booked or charged."}
              </p>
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

        {isFolding && summary && (
          <div
            ref={foldRef}
            className="pointer-events-none absolute inset-0 overflow-hidden perspective-[1400px]"
          >
            <FoldingPaper
              ref={paperRef}
              flapRef={flapRef}
              shadeRef={shadeRef}
              box={summary.box}
            >
              {summary.content}
            </FoldingPaper>
          </div>
        )}
      </div>
    </Dialog>
  );
}
