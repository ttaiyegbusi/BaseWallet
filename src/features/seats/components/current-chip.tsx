import {
  formatNaira,
  formatSeatFee,
  kindName,
  routeArrow,
  routeName,
} from "../format";
import { findSeat, totalFee } from "../rules";
import { isPendingBlocked, type SeatState } from "../seat-reducer";
import type { SeatBooking } from "../types";

interface CurrentChipProps {
  booking: SeatBooking;
  state: SeatState;
}

function chipContent({ booking, state }: CurrentChipProps) {
  const flight = booking.flights[state.flightIndex];
  const flightCount = booking.flights.length;
  const groupSize = booking.passengers.length;

  if (state.phase === "finished") {
    const seatCount = groupSize * flightCount;
    return {
      look: "done",
      badge: "✓",
      kicker: flightCount === 2 ? "Both flights" : "All flights",
      title: "Everyone has a seat",
      detail: `${seatCount} of ${seatCount} seats · ${formatNaira(totalFee(booking, state.seats))}`,
    } as const;
  }
  if (state.phase === "handover") {
    const nextFlight = booking.flights[state.flightIndex + 1];
    return {
      look: "done",
      badge: "✓",
      kicker: `Flight ${state.flightIndex + 1} of ${flightCount}`,
      title: `${routeName(flight)} done`,
      detail: `${groupSize} of ${groupSize} seats · next, ${routeName(nextFlight)}`,
    } as const;
  }

  const passenger = booking.passengers[state.passengerIndex];
  const current = {
    badge: passenger.initials,
    kicker: `✈ Flight ${state.flightIndex + 1} · ${routeArrow(flight)}`,
    title: passenger.fullName,
  };
  if (isPendingBlocked(booking, state)) {
    return {
      ...current,
      look: "blocked",
      detail: `${state.pendingSeat} is adults only, pick another`,
    } as const;
  }
  const seatId =
    state.pendingSeat ?? state.seats[state.flightIndex][state.passengerIndex];
  const seat = seatId ? findSeat(flight, seatId) : undefined;
  return {
    ...current,
    look: "choosing",
    detail: seat
      ? `${seat.id} · ${kindName[seat.kind]} · ${formatSeatFee(booking.prices[seat.kind])}`
      : "Tap a seat on the map",
  } as const;
}

const LOOKS = {
  choosing: {
    box: "border-accent-line bg-accent-soft",
    badge: "bg-accent",
    kicker: "text-accent-text",
    detail: "text-body",
  },
  blocked: {
    box: "border-danger-line bg-danger-soft",
    badge: "bg-accent",
    kicker: "text-accent-text",
    detail: "text-danger-text",
  },
  done: {
    box: "border-done-line bg-done-soft",
    badge: "bg-done",
    kicker: "text-done-text",
    detail: "text-done-text",
  },
};

/** The opened-out part of the pill: whose turn it is and their seat. */
export function CurrentChip(props: CurrentChipProps) {
  const content = chipContent(props);
  const look = LOOKS[content.look];

  return (
    <div
      aria-live="polite"
      className={`flex w-full min-w-[230px] items-center gap-2.5 rounded-[28px] border py-1.5 pr-3.5 pl-1.5 md:w-auto md:max-w-[280px] ${look.box}`}
    >
      <span
        aria-hidden="true"
        className={`flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white ${look.badge}`}
      >
        {content.badge}
      </span>
      <span className="min-w-0 whitespace-nowrap">
        <span
          className={`block text-[10px] font-semibold tracking-[0.4px] uppercase ${look.kicker}`}
        >
          {content.kicker}
        </span>
        <span className="block truncate text-sm font-semibold">
          {content.title}
        </span>
        <span className={`block text-xs ${look.detail}`}>{content.detail}</span>
      </span>
    </div>
  );
}
