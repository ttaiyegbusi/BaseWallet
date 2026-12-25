import { type Dispatch, type RefObject, useCallback, useState } from "react";
import { routeName } from "../format";
import { isFlightOpen, type SeatAction, type SeatState } from "../seat-reducer";
import type { CabinItem, Seat, SeatBooking } from "../types";
import { CabinStrip, DividerStrip, FacilityStrip, WingMarkers } from "./cabin";
import { SeatButton } from "./seat-button";

const ROOMY =
  "[--aisle:24px] [--seat-gap:3px] [--seat:34px] sm:[--aisle:48px] sm:[--seat-gap:4px] sm:[--seat:40px]";
/** Fits up to ten seats across. */
const COMPACT =
  "[--aisle:20px] [--seat-gap:3px] [--seat:28px] sm:[--aisle:36px] sm:[--seat-gap:4px] sm:[--seat:37px]";

interface SeatMapProps {
  booking: SeatBooking;
  state: SeatState;
  dispatch: Dispatch<SeatAction>;
  pillRef: RefObject<HTMLElement | null>;
}

export function SeatMap({ booking, state, dispatch, pillRef }: SeatMapProps) {
  const [hoveredSeat, setHoveredSeat] = useState<string | null>(null);
  const [openSeat, setOpenSeat] = useState<string | null>(null);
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
      return <DividerStrip key={item.id} blockSizes={blockSizes} />;
    }
    if (item.type === "facilities") {
      return (
        <FacilityStrip
          key={item.id}
          facilities={item.blocks}
          blockSizes={blockSizes}
          hasExitDoors={item.hasExitDoors}
        />
      );
    }
    const [wingStart, wingEnd] = flight.wingRows;
    return (
      <div key={item.number} className="relative py-1">
        {item.number >= wingStart && item.number <= wingEnd && (
          <WingMarkers showLabel={item.number === wingStart + 1} />
        )}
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
      className={`flex w-full max-w-[585px] flex-col items-center rounded-t-[110px] rounded-b-2xl bg-white pt-[60px] pb-[52px] sm:rounded-t-[200px] ${seatSizes}`}
    >
      <div
        role="group"
        aria-label="Flights"
        className="flex h-[60px] w-[calc(100%-48px)] max-w-[420px] gap-1 rounded-[30px] bg-canvas p-1"
      >
        {booking.flights.map((item, index) => {
          const isCurrent = index === state.flightIndex;
          const isOpen = isFlightOpen(state, index);
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={isCurrent}
              disabled={!isOpen}
              title={isOpen ? undefined : `Finish flight ${index} first`}
              onClick={() =>
                dispatch({ type: "goToFlight", flightIndex: index })
              }
              className={`flex-1 rounded-[26px] transition-colors ${
                isCurrent ? "bg-white shadow-[0_3px_8px_rgb(15_19_31/0.1)]" : ""
              }`}
            >
              <span className="block text-xs text-body">
                Flight {index + 1} of {booking.flights.length}
              </span>
              <span className="block text-sm font-medium">
                {routeName(item)}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-6">
        <div
          aria-hidden="true"
          className="mb-1 flex h-7 items-center text-sm font-medium"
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
        {flight.cabin.map(renderCabinItem)}
      </div>
    </section>
  );
}
