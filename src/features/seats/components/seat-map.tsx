import { MotionConfig } from "motion/react";
import {
  type Dispatch,
  type RefObject,
  useCallback,
  useEffect,
  useState,
} from "react";
import { GlassTabs } from "@/components/glass/glass-tabs";
import { routeName } from "../format";
import { isFlightOpen, type SeatAction, type SeatState } from "../seat-reducer";
import type { CabinItem, Seat, SeatBooking } from "../types";
import { CabinStrip, ExitMarkers, FacilityStrip, WingMarkers } from "./cabin";
import { SeatButton } from "./seat-button";
import { loadSeatViews } from "./seat-view";

const ROOMY =
  "[--aisle:24px] [--seat-gap:3px] [--seat:34px] sm:[--aisle:48px] sm:[--seat-gap:4px] sm:[--seat:40px]";
/** Fits up to ten seats across. */
const COMPACT =
  "[--aisle:20px] [--seat-gap:3px] [--seat:28px] sm:[--aisle:51px] sm:[--seat-gap:7px] sm:[--seat:37px]";

const ROW = "py-1 sm:py-[3.5px]";

interface SeatMapProps {
  booking: SeatBooking;
  state: SeatState;
  dispatch: Dispatch<SeatAction>;
  pillRef: RefObject<HTMLElement | null>;
}

export function SeatMap({ booking, state, dispatch, pillRef }: SeatMapProps) {
  const [hoveredSeat, setHoveredSeat] = useState<string | null>(null);
  const [openSeat, setOpenSeat] = useState<string | null>(null);
  useEffect(loadSeatViews, []);
  const closeSeat = useCallback(() => setOpenSeat(null), []);
  const flight = booking.flights[state.flightIndex];
  const blockSizes = flight.columns.map((letters) => letters.length);
  const seatSizes = flight.columns.flat().length > 8 ? COMPACT : ROOMY;
  const seated = state.seats[state.flightIndex];
  const passenger = booking.passengers[state.passengerIndex];

  function renderSeat(seat: Seat) {
    const ownerIndex = seated.indexOf(seat.id);
    return (
      <SeatButton
        key={seat.id}
        flight={flight}
        seat={seat}
        price={booking.prices[seat.kind]}
        passenger={passenger}
        owner={ownerIndex === -1 ? undefined : booking.passengers[ownerIndex]}
        isOpen={openSeat === seat.id}
        showLabel={hoveredSeat === seat.id && openSeat === null}
        pillRef={pillRef}
        onHover={setHoveredSeat}
        onToggle={() => {
          setHoveredSeat(null);
          setOpenSeat(openSeat === seat.id ? null : seat.id);
        }}
        onClose={closeSeat}
        onPick={() => {
          closeSeat();
          dispatch({ type: "pickSeat", seatId: seat.id });
        }}
        onRemove={() => {
          closeSeat();
          dispatch({ type: "removeSeat", seatId: seat.id });
        }}
      />
    );
  }

  function renderCabinItem(item: CabinItem) {
    if (item.type === "divider") {
      return <div key={item.id} className="h-[30px]" />;
    }
    if (item.type === "facilities") {
      return (
        <div key={item.id} className={ROW}>
          <FacilityStrip facilities={item.blocks} blockSizes={blockSizes} />
        </div>
      );
    }
    const wing = flight.wings.find(([start]) => start === item.number);
    return (
      <div key={item.number} className={`relative ${ROW}`}>
        {wing && <WingMarkers rowCount={wing[1] - wing[0] + 1} />}
        {item.hasExits && <ExitMarkers />}
        <CabinStrip
          aisle={<span aria-hidden="true">{item.number}</span>}
          blocks={item.blocks.map((seats) => (
            <div key={seats[0].id} className="flex gap-(--seat-gap)">
              {seats.map(renderSeat)}
            </div>
          ))}
        />
      </div>
    );
  }

  return (
    <section
      aria-label={`Seat map, ${routeName(flight)}`}
      className={`flex w-full max-w-[686px] flex-col items-center rounded-t-[110px] rounded-b-2xl bg-white pt-14 pb-[52px] sm:rounded-t-[200px] ${seatSizes}`}
    >
      <div data-step="flight" className="w-[calc(100%-48px)] max-w-[387px]">
        <GlassTabs
          label="Flights"
          tabs={booking.flights.map((item, index) => {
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
                    {routeName(item)}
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
          tabClass="flex-1"
          chosenClass="text-ink"
          otherClass="text-ink"
          restClass="bg-white shadow-[0_3px_8px_rgb(15_19_31/0.1)]"
        />
      </div>

      <div className="mt-5.5">
        <div
          aria-hidden="true"
          className="mb-[9px] flex h-7 items-center text-sm font-medium"
        >
          <CabinStrip
            blocks={flight.columns.map((letters) => (
              <div key={letters[0]} className="flex gap-(--seat-gap)">
                {letters.map((letter) => (
                  <span key={letter} className="w-(--seat) text-center">
                    {letter}
                  </span>
                ))}
              </div>
            ))}
          />
        </div>
        {/* A new map for each flight, so only a seat just picked moves. */}
        <MotionConfig key={flight.id} reducedMotion="user">
          {flight.cabin.map(renderCabinItem)}
        </MotionConfig>
      </div>
    </section>
  );
}
