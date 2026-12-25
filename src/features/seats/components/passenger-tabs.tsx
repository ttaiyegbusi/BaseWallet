import { Check } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef } from "react";
import { formatNaira } from "../format";
import { findSeat, totalFee } from "../rules";
import { isPendingBlocked, type SeatState } from "../seat-reducer";
import type { SeatBooking } from "../types";
import { glide } from "./motion";
import { PersonIcon } from "./person-icon";

// Every position is worked out from these, so the outline and the icons it
// passes always move together.
const ICON_WIDTH = 30;
const OPEN_WIDTH = 168;
const GAP = 7;
/** Space between the outline and the avatar inside it. */
const INSET = 5;

interface PassengerTabsProps {
  booking: SeatBooking;
  state: SeatState;
  onSelect: (passengerIndex: number) => void;
}

function seatDetail(booking: SeatBooking, state: SeatState): string {
  const seatId =
    state.pendingSeat ?? state.seats[state.flightIndex][state.passengerIndex];
  if (!seatId) return "Tap a seat on the map";
  if (isPendingBlocked(booking, state)) return `${seatId} is adults only`;
  const seat = findSeat(booking.flights[state.flightIndex], seatId);
  const price = seat ? booking.prices[seat.kind] : 0;
  return `${seatId} · ${price === 0 ? "Included" : formatNaira(price)}`;
}

/** The group as a row of icons. The current passenger's one is opened out. */
export function PassengerTabs({
  booking,
  state,
  onSelect,
}: PassengerTabsProps) {
  const { phase, flightIndex, passengerIndex } = state;
  const isChoosing = phase === "choosing";
  const isBlocked = isPendingBlocked(booking, state);
  const seated = state.seats[flightIndex];

  // When nobody is choosing, a "done" chip takes the first place in the row.
  const openSlot = isChoosing ? passengerIndex : 0;
  const slotOffset = isChoosing ? 0 : 1;
  const slotCount = booking.passengers.length + slotOffset;
  const slotX = (slot: number) =>
    slot * (ICON_WIDTH + GAP) + (slot > openSlot ? OPEN_WIDTH - ICON_WIDTH : 0);

  // Large groups don't fit, so the row scrolls to keep the open one in view.
  const scrollerRef = useRef<HTMLDivElement>(null);
  const openCentre = openSlot * (ICON_WIDTH + GAP) + OPEN_WIDTH / 2;
  useEffect(() => {
    const scroller = scrollerRef.current;
    scroller?.scrollTo({
      left: openCentre - scroller.clientWidth / 2,
      behavior: "smooth",
    });
  }, [openCentre]);

  let outline = "border-brand bg-brand-faint";
  if (!isChoosing) outline = "border-done-line bg-done-soft";
  else if (isBlocked) outline = "border-danger bg-danger-soft";

  return (
    <div
      ref={scrollerRef}
      className="-m-1 [scrollbar-width:none] overflow-x-auto p-1"
    >
      <motion.div
        role="group"
        aria-label="Passengers"
        className="relative h-10"
        initial={false}
        animate={{
          width: OPEN_WIDTH + (slotCount - 1) * (ICON_WIDTH + GAP),
        }}
        transition={glide}
      >
        <motion.span
          aria-hidden="true"
          data-testid="passenger-outline"
          className={`absolute inset-y-0 left-0 rounded-full border transition-colors duration-300 ${outline}`}
          style={{ width: OPEN_WIDTH }}
          initial={false}
          animate={{ x: slotX(openSlot) }}
          transition={glide}
        />

        <motion.div
          aria-hidden={isChoosing}
          className="absolute inset-y-0 left-0 flex items-center gap-1.5 whitespace-nowrap"
          style={{ paddingLeft: INSET, pointerEvents: "none" }}
          initial={false}
          animate={{ opacity: isChoosing ? 0 : 1, scale: isChoosing ? 0.9 : 1 }}
          transition={glide}
        >
          <span className="flex size-7.5 items-center justify-center rounded-full bg-done text-white">
            <Check aria-hidden="true" className="size-4" />
          </span>
          <span className="text-[11px] leading-[14px] text-done-text">
            <span className="block text-xs font-medium">
              {phase === "finished"
                ? "Everyone is seated"
                : `Flight ${flightIndex + 1} done`}
            </span>
            {phase === "finished"
              ? `Seat fee ${formatNaira(totalFee(booking, state.seats))}`
              : "All seats chosen"}
          </span>
        </motion.div>

        {booking.passengers.map((passenger, index) => {
          const isOpen = isChoosing && index === passengerIndex;
          const seatId = seated[index];
          const label = `${passenger.fullName}, ${seatId ? `seat ${seatId}` : "no seat yet"}`;
          return (
            <motion.button
              key={passenger.id}
              type="button"
              aria-label={label}
              aria-current={isOpen}
              title={isOpen ? undefined : label}
              onClick={() => onSelect(index)}
              className="absolute inset-y-0 left-0 overflow-hidden rounded-full text-left"
              initial={false}
              animate={{
                x: slotX(index + slotOffset),
                width: isOpen ? OPEN_WIDTH : ICON_WIDTH,
              }}
              whileTap={{ scale: 0.96 }}
              transition={glide}
            >
              <motion.span
                className="flex h-full items-center gap-1.5"
                initial={false}
                animate={{ x: isOpen ? INSET : 0 }}
                transition={glide}
              >
                <span
                  className={`relative size-7.5 shrink-0 rounded-full text-[11px] font-medium text-white transition-colors duration-300 ${
                    isOpen || seatId ? "bg-brand" : "bg-canvas"
                  }`}
                >
                  <span
                    className={`absolute inset-0 flex items-center justify-center transition-opacity duration-200 ${isOpen ? "" : "opacity-0"}`}
                  >
                    {passenger.initials}
                  </span>
                  <span
                    className={`absolute inset-0 flex items-center justify-center transition-opacity duration-200 ${isOpen ? "opacity-0" : ""}`}
                  >
                    {seatId ?? <PersonIcon className="h-[15px]" />}
                  </span>
                </span>
                <motion.span
                  className="block shrink-0 text-[11px] leading-[14px]"
                  style={{ width: OPEN_WIDTH - ICON_WIDTH - INSET - 16 }}
                  initial={false}
                  animate={{ opacity: isOpen ? 1 : 0 }}
                  // The name waits until the icons sliding past have cleared it.
                  transition={
                    isOpen ? { duration: 0.2, delay: 0.14 } : { duration: 0.1 }
                  }
                >
                  <span className="block truncate text-xs font-medium">
                    {passenger.fullName}
                  </span>
                  <span
                    className={`block truncate ${isOpen && isBlocked ? "text-danger-text" : "text-body"}`}
                  >
                    {isOpen ? seatDetail(booking, state) : (seatId ?? "")}
                  </span>
                </motion.span>
              </motion.span>
            </motion.button>
          );
        })}
      </motion.div>
    </div>
  );
}
