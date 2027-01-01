import { ChevronLeft, ChevronRight } from "lucide-react";
import type { CSSProperties, Dispatch, ReactNode } from "react";
import { GlassTabs } from "@/components/glass/glass-tabs";
import { routeName } from "../format";
import { isFlightOpen, type SeatAction, type SeatState } from "../seat-reducer";
import type { SeatBooking } from "../types";
import { useSlidingRow } from "./use-sliding-row";

/** Each side of the row fades out while there is more to slide to. */
const FADE =
  "[mask-image:linear-gradient(to_right,transparent,#000_var(--fade-left),#000_calc(100%-var(--fade-right)),transparent)]";

interface FlightTabsProps {
  booking: SeatBooking;
  state: SeatState;
  dispatch: Dispatch<SeatAction>;
}

/** One tab for each flight. The row slides sideways when they don't all fit. */
export function FlightTabs({ booking, state, dispatch }: FlightTabsProps) {
  const { rowRef, hasMore, measure, slide } = useSlidingRow(state.flightIndex);

  return (
    <div
      data-step="flight"
      className="relative w-[calc(100%-32px)] max-w-[508px] sm:w-[calc(100%-160px)]"
    >
      <div
        ref={rowRef}
        onScroll={measure}
        style={
          {
            "--fade-left": hasMore.left ? "44px" : "0px",
            "--fade-right": hasMore.right ? "44px" : "0px",
          } as CSSProperties
        }
        // The padding leaves room for the glass, which grows when it moves.
        className={`-my-4 [scrollbar-width:none] overflow-x-auto overflow-y-hidden overscroll-x-contain py-4 ${FADE}`}
      >
        <div className="mx-auto w-max px-2">
          <GlassTabs
            label="Flights"
            tabs={booking.flights.map((flight, index) => {
              const isOpen = isFlightOpen(state, index);
              return {
                id: index,
                isDisabled: !isOpen,
                title: isOpen ? undefined : `Finish flight ${index} first`,
                content: (
                  <>
                    <span className="block text-xs text-body">
                      Flight {index + 1} of {booking.flights.length}
                    </span>
                    <span className="block text-sm font-medium">
                      {routeName(flight)}
                    </span>
                  </>
                ),
              };
            })}
            chosen={state.flightIndex}
            onChoose={(flightIndex) =>
              dispatch({ type: "goToFlight", flightIndex })
            }
            height={47}
            inset={4}
            className="[--bar:var(--color-canvas)]"
            tabClass="px-6 whitespace-nowrap"
            chosenClass="text-ink"
            otherClass="text-ink"
            restClass="bg-white shadow-[0_3px_8px_rgb(15_19_31/0.1)]"
          />
        </div>
      </div>
      {hasMore.left && (
        <SlideButton
          label="Show earlier flights"
          className="right-full mr-2"
          onClick={() => slide(-1)}
        >
          <ChevronLeft aria-hidden="true" className="size-4" />
        </SlideButton>
      )}
      {hasMore.right && (
        <SlideButton
          label="Show later flights"
          className="left-full ml-2"
          onClick={() => slide(1)}
        >
          <ChevronRight aria-hidden="true" className="size-4" />
        </SlideButton>
      )}
    </div>
  );
}

interface SlideButtonProps {
  label: string;
  className: string;
  onClick: () => void;
  children: ReactNode;
}

/** Phones have no room for it, and swipe instead. */
function SlideButton({
  label,
  className,
  onClick,
  children,
}: SlideButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`absolute top-1/2 hidden size-7 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-[0_2px_8px_rgb(15_19_31/0.16)] sm:flex ${className}`}
    >
      {children}
    </button>
  );
}
