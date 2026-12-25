import {
  AnimatePresence,
  motion,
  MotionConfig,
  useTransform,
} from "motion/react";
import { type Dispatch, useEffect, useId, useRef } from "react";
import { routeCodes } from "../format";
import { firstWithoutSeat, isComplete } from "../rules";
import {
  isEveryFlightComplete,
  type SeatAction,
  type SeatState,
} from "../seat-reducer";
import type { SeatBooking } from "../types";
import { FlightSeatList } from "./flight-seat-list";
import { PassengerTabs } from "./passenger-tabs";
import { SameSeatsOffer } from "./same-seats-offer";
import { usePullUp } from "./use-pull-up";

/** Lets the user see the seat fill in before the pill covers the map. */
const SEE_SEAT_SECONDS = 0.25;

interface SeatPillProps {
  booking: SeatBooking;
  state: SeatState;
  dispatch: Dispatch<SeatAction>;
  onReview: () => void;
}

function nextButtonLabel(booking: SeatBooking, state: SeatState): string {
  const { flightIndex, passengerIndex, seats } = state;
  if (isEveryFlightComplete(state)) return "Review seats";
  // Treat the current passenger as seated, since Next needs them to be.
  const afterThis = seats[flightIndex].map((seat, index) =>
    index === passengerIndex ? (seat ?? "current") : seat,
  );
  const waiting = firstWithoutSeat(afterThis, passengerIndex + 1);
  if (waiting !== -1) return `Next: ${booking.passengers[waiting].firstName}`;
  return flightIndex === seats.length - 1
    ? "Review seats"
    : `Finish Flight ${flightIndex + 1}`;
}

export function SeatPill({
  booking,
  state,
  dispatch,
  onReview,
}: SeatPillProps) {
  const detailsId = useId();
  const { isOpen, contentRef, height, y, moveTo, handleProps } = usePullUp();
  const detailsOpacity = useTransform(height, [0, 40, 180], [0, 0.2, 1]);

  const { flightIndex, passengerIndex, blockedSeat, seats } = state;
  const flight = booking.flights[flightIndex];
  const groupSize = booking.passengers.length;
  const completeFlights = seats.filter(isComplete).length;
  const isReviewing = isOpen && isComplete(seats[flightIndex]);
  const status = isReviewing
    ? "Reviewing"
    : `Picking for ${booking.passengers[passengerIndex].firstName}`;

  const canGoBack = isReviewing || flightIndex > 0 || passengerIndex > 0;
  const canGoNext =
    blockedSeat === null && seats[flightIndex][passengerIndex] !== null;

  // Opens for review when a flight's last seat is chosen, and closes when the
  // user moves to another flight.
  const previous = useRef({ flightIndex, completeFlights });
  useEffect(() => {
    const before = previous.current;
    previous.current = { flightIndex, completeFlights };
    if (flightIndex !== before.flightIndex) moveTo(false);
    else if (completeFlights > before.completeFlights) {
      moveTo(true, { delay: SEE_SEAT_SECONDS });
    }
  }, [flightIndex, completeFlights, moveTo]);

  function handleBack() {
    if (isReviewing) moveTo(false);
    else dispatch({ type: "back" });
  }

  function handleSelect(index: number) {
    // Picking someone during the review means changing their seat, so the map
    // has to be visible.
    if (isReviewing) moveTo(false);
    dispatch({ type: "goToPassenger", passengerIndex: index });
  }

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
            if (event.key === "Escape" && isOpen) moveTo(false);
          }}
          className="w-full rounded-2xl bg-panel p-0.5 pb-1 text-sm shadow-pill md:w-[596px]"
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
                {isReviewing ? groupSize : passengerIndex + 1} of {groupSize}{" "}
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
              {blockedSeat && (
                <span className="sr-only">
                  {blockedSeat} is for adults only. Pick another seat.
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

          <motion.div
            id={detailsId}
            inert={!isOpen}
            style={{ height, opacity: detailsOpacity }}
            className="overflow-hidden rounded-xl"
          >
            <div
              ref={contentRef}
              className="grid max-h-[50dvh] gap-1 overflow-y-auto overscroll-contain pb-1 md:grid-cols-2"
            >
              {booking.flights.map((item, index) => (
                <FlightSeatList
                  key={item.id}
                  booking={booking}
                  flightIndex={index}
                  seats={seats[index]}
                />
              ))}
            </div>
          </motion.div>

          <div className="flex flex-col justify-between gap-3 rounded-[14px] bg-white p-2 md:flex-row md:items-center md:p-3">
            <PassengerTabs
              booking={booking}
              state={state}
              onSelect={handleSelect}
            />
            <div className="flex shrink-0 gap-1 font-medium">
              <button
                type="button"
                disabled={!canGoBack}
                onClick={handleBack}
                className="h-10 w-[70px] rounded-full border border-brand bg-white text-brand transition-colors disabled:border-line-strong disabled:text-muted"
              >
                Back
              </button>
              <button
                type="button"
                disabled={!canGoNext}
                onClick={() =>
                  isEveryFlightComplete(state)
                    ? onReview()
                    : dispatch({ type: "next" })
                }
                className="h-10 flex-1 rounded-full bg-brand whitespace-nowrap text-white transition-colors disabled:bg-[#a1a7af] md:w-[118px] md:flex-none"
              >
                {nextButtonLabel(booking, state)}
              </button>
            </div>
          </div>
        </motion.section>
      </div>
    </MotionConfig>
  );
}
