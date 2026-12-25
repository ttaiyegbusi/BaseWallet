import {
  AnimatePresence,
  motion,
  MotionConfig,
  useTransform,
} from "motion/react";
import { type Dispatch, useId } from "react";
import { formatNaira, routeCodes, routeName } from "../format";
import { countSeated, firstWithoutSeat, isComplete, totalFee } from "../rules";
import {
  isPendingBlocked,
  type SeatAction,
  type SeatState,
} from "../seat-reducer";
import type { SeatBooking } from "../types";
import { FlightSeatList } from "./flight-seat-list";
import { PassengerTabs } from "./passenger-tabs";
import { SameSeatsOffer } from "./same-seats-offer";
import { usePullUp } from "./use-pull-up";

interface SeatPillProps {
  booking: SeatBooking;
  state: SeatState;
  dispatch: Dispatch<SeatAction>;
  onReview: () => void;
}

function nextButtonLabel(booking: SeatBooking, state: SeatState): string {
  const { phase, flightIndex, passengerIndex, seats } = state;
  if (phase === "finished") return "Review seats";
  if (phase === "handover") {
    return `Start flight ${flightIndex + 2}`;
  }
  // Treat the current passenger as seated, since Next needs them to be.
  const afterThis = seats[flightIndex].map((seat, index) =>
    index === passengerIndex ? (seat ?? "current") : seat,
  );
  const waiting = firstWithoutSeat(afterThis, passengerIndex + 1);
  if (waiting !== -1) return `Next: ${booking.passengers[waiting].firstName}`;
  const othersComplete = seats.every(
    (flight, index) => index === flightIndex || isComplete(flight),
  );
  return othersComplete ? "Done" : `Finish flight ${flightIndex + 1}`;
}

function statusText(booking: SeatBooking, state: SeatState): string {
  if (state.phase === "finished") return "Ready to review";
  if (state.phase === "handover") {
    return `Next, ${routeName(booking.flights[state.flightIndex + 1])}`;
  }
  return `Picking for ${booking.passengers[state.passengerIndex].firstName}`;
}

export function SeatPill({
  booking,
  state,
  dispatch,
  onReview,
}: SeatPillProps) {
  const detailsId = useId();
  const { isOpen, contentRef, height, y, close, handleProps } = usePullUp();
  const detailsOpacity = useTransform(height, [0, 40, 180], [0, 0.2, 1]);

  const { phase, flightIndex, passengerIndex, pendingSeat } = state;
  const flight = booking.flights[flightIndex];
  const groupSize = booking.passengers.length;
  const isChoosing = phase === "choosing";
  const isBlocked = isPendingBlocked(booking, state);
  const status = statusText(booking, state);

  const canGoBack = !isChoosing || flightIndex > 0 || passengerIndex > 0;
  const hasSeat =
    pendingSeat !== null || state.seats[flightIndex][passengerIndex] !== null;
  const canGoNext = !isChoosing || (hasSeat && !isBlocked);

  return (
    <MotionConfig reducedMotion="user">
      <div className="pointer-events-none fixed inset-x-2 bottom-3 z-20 flex flex-col items-center gap-2.5 *:pointer-events-auto md:bottom-[22px]">
        <SameSeatsOffer
          booking={booking}
          state={state}
          onAccept={() => dispatch({ type: "useSameSeats" })}
        />

        <motion.section
          aria-label="Passenger seat picker"
          style={{ y }}
          onKeyDown={(event) => {
            if (event.key === "Escape" && isOpen) close();
          }}
          className="w-full rounded-2xl bg-panel p-0.5 pb-1 text-sm shadow-pill md:w-[620px]"
        >
          <div className="relative flex h-9 items-center justify-between px-3 whitespace-nowrap">
            {/* The whole bar is the handle, so it is easy to grab. */}
            <motion.button
              type="button"
              aria-expanded={isOpen}
              aria-controls={detailsId}
              aria-label={
                isOpen
                  ? "Hide all passengers"
                  : "Show all passengers and their seats"
              }
              {...handleProps}
              className="absolute inset-0 touch-none rounded-t-2xl select-none active:cursor-grabbing"
            >
              <span
                aria-hidden="true"
                className="absolute top-[3px] left-1/2 h-[3px] w-5 -translate-x-1/2 rounded-full bg-seat-taken"
              />
            </motion.button>
            <p
              aria-live="polite"
              className="pointer-events-none relative flex items-center"
            >
              <span className="font-medium">
                {isChoosing ? passengerIndex + 1 : groupSize} of {groupSize}{" "}
                Seats
              </span>
              <span aria-hidden="true" className="mx-2 text-muted">
                ·
              </span>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={status}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="text-body"
                >
                  {status}
                </motion.span>
              </AnimatePresence>
              {isBlocked && (
                <span className="sr-only">
                  {pendingSeat} is for adults only. Pick another seat.
                </span>
              )}
            </p>
            <p className="pointer-events-none relative flex items-center text-body">
              <span className="max-sm:sr-only">{routeCodes(flight)}</span>
              <span
                aria-hidden="true"
                className="mx-2.5 h-3 w-px bg-line-strong max-sm:hidden"
              />
              Flight {flightIndex + 1} of {booking.flights.length}
            </p>
          </div>

          <div className="overflow-hidden rounded-[14px] bg-white">
            <motion.div
              id={detailsId}
              inert={!isOpen}
              style={{ height, opacity: detailsOpacity }}
              className="overflow-hidden"
            >
              <div
                ref={contentRef}
                className="max-h-[50dvh] overflow-y-auto overscroll-contain px-3 pt-3"
              >
                <div className="grid gap-3 md:grid-cols-2">
                  {booking.flights.map((item, index) => (
                    <FlightSeatList
                      key={item.id}
                      booking={booking}
                      flightIndex={index}
                      seats={state.seats[index]}
                    />
                  ))}
                </div>
                <div className="mt-3 flex justify-between border-b border-line pb-3">
                  <span className="text-body">
                    {countSeated(state.seats.flat())} of{" "}
                    {groupSize * booking.flights.length} seats chosen
                  </span>
                  <span className="font-medium">
                    Seat fee {formatNaira(totalFee(booking, state.seats))}
                  </span>
                </div>
              </div>
            </motion.div>

            <div className="flex flex-col justify-between gap-3 p-2 md:flex-row md:items-center md:p-3">
              <PassengerTabs
                booking={booking}
                state={state}
                onSelect={(index) =>
                  dispatch({ type: "goToPassenger", passengerIndex: index })
                }
              />
              <div className="flex shrink-0 gap-1 font-medium">
                <button
                  type="button"
                  disabled={!canGoBack}
                  onClick={() => dispatch({ type: "back" })}
                  className="h-10 w-[70px] rounded-full border border-brand bg-white text-brand transition-colors disabled:border-line-strong disabled:text-muted"
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={!canGoNext}
                  onClick={() =>
                    phase === "finished"
                      ? onReview()
                      : dispatch({ type: "next" })
                  }
                  className="h-10 flex-1 rounded-full bg-brand whitespace-nowrap text-white transition-colors disabled:bg-[#a1a7af] md:w-[114px] md:flex-none"
                >
                  {nextButtonLabel(booking, state)}
                </button>
              </div>
            </div>
          </div>
        </motion.section>
      </div>
    </MotionConfig>
  );
}
