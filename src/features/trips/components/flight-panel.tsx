"use client";

import { ArrowLeft, X } from "lucide-react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { Offer } from "@/features/flights/types";
import type { ChatAction } from "../chat";
import type { TripBrief } from "../types";
import { ChangeFlight } from "./change-flight";
import { FlightDetails } from "./flight-details";

/** Starts and lands softly. The shade and the panel move as one. */
const SLIDE = { type: "spring", visualDuration: 0.42, bounce: 0 } as const;
/** Leaves a little faster, and lets clicks through to the trip at once. */
const LEAVE = {
  pointerEvents: "none",
  transition: { ...SLIDE, visualDuration: 0.34 },
} as const;

const roundButton =
  "flex size-9 items-center justify-center rounded-full bg-canvas text-body transition-colors hover:bg-panel";

interface FlightPanelProps {
  /** Null while the panel is closed. */
  offer: Offer | null;
  brief: TripBrief;
  dispatch: (action: ChatAction) => void;
  onClose: () => void;
}

function OpenPanel({
  offer,
  brief,
  dispatch,
  onClose,
}: FlightPanelProps & { offer: Offer }) {
  const [isChanging, setIsChanging] = useState(false);
  const panelRef = useRef<HTMLElement>(null);

  // The chat stays usable next to it, so this isn't a real dialog.
  useEffect(() => {
    const opener = document.activeElement;
    // Without preventScroll, the browser scrolls the panel straight into view.
    panelRef.current?.focus({ preventScroll: true });
    return () => {
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, []);

  return (
    <motion.section
      ref={panelRef}
      tabIndex={-1}
      aria-label="Your flight"
      onKeyDown={(event) => event.key === "Escape" && onClose()}
      initial={{ x: "100%" }}
      animate={{ x: 0, pointerEvents: "auto" }}
      exit={{ x: "100%", ...LEAVE }}
      transition={SLIDE}
      className="pointer-events-auto absolute inset-y-0 right-0 flex w-full flex-col overflow-hidden bg-white text-sm outline-none lg:max-w-[580px] lg:rounded-3xl"
    >
      <div className="flex shrink-0 items-center justify-between px-4 pt-4 pb-2 sm:px-6">
        {isChanging ? (
          <button
            type="button"
            aria-label="Back to your flight"
            onClick={() => setIsChanging(false)}
            className={roundButton}
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
          </button>
        ) : (
          <span />
        )}
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className={roundButton}
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      </div>
      {isChanging ? (
        <ChangeFlight
          key={offer.reference}
          current={offer}
          brief={brief}
          onSwitch={(next) => {
            dispatch({ type: "switchFlight", offer: next, current: offer });
            onClose();
          }}
        />
      ) : (
        <FlightDetails
          offer={offer}
          onChange={() => setIsChanging(true)}
          onRemove={() => {
            dispatch({ type: "removeFlight" });
            onClose();
          }}
        />
      )}
    </motion.section>
  );
}

/** Slides over the trip, from the side of the chat. */
export function FlightPanel({ offer, onClose, ...rest }: FlightPanelProps) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="pointer-events-none absolute inset-0 z-10 overflow-clip lg:rounded-3xl">
        <AnimatePresence>
          {offer && (
            <motion.div
              key="shade"
              aria-hidden="true"
              onClick={onClose}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, pointerEvents: "auto" }}
              exit={{ opacity: 0, ...LEAVE }}
              transition={SLIDE}
              className="pointer-events-auto absolute inset-0 bg-[rgb(15_30_50/0.45)]"
            />
          )}
          {offer && (
            <OpenPanel key="panel" offer={offer} onClose={onClose} {...rest} />
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
