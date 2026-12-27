import { ChevronRight, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Panel, panelCard } from "@/components/panel";
import { ScrollTarget } from "@/components/scroll-target";
import { Bags } from "@/features/flights/components/bags";
import { Dot } from "@/features/flights/components/dot";
import { JourneyHeading } from "@/features/flights/components/itinerary";
import { JourneyTimeline } from "@/features/flights/components/journey-timeline";
import { firstLeg } from "@/features/flights/journey";
import { dateParts } from "@/features/flights/time";
import type { Journey } from "@/features/flights/types";
import { PersonIcon } from "@/features/seats/components/person-icon";
import type { FlightSeats } from "@/features/seats/rules";
import { typeName } from "@/features/travellers/format";
import { bookingHref, bookingJourneys, isUpcoming } from "../bookings";
import type { BookingChanges } from "../changes";
import type { Booking } from "../types";

const DIRECTIONS = ["Departure", "Return"];

interface DirectionSwitchProps {
  journeys: Journey[];
  selected: number;
  onSelect: (index: number) => void;
}

function DirectionSwitch({
  journeys,
  selected,
  onSelect,
}: DirectionSwitchProps) {
  return (
    <span
      role="group"
      aria-label="Show flights"
      className="my-1.5 -mr-1.5 flex rounded-full bg-line p-0.5 font-medium"
    >
      {journeys.map((journey, index) => {
        const { day, month } = dateParts(firstLeg(journey).departs);
        return (
          <button
            key={DIRECTIONS[index]}
            type="button"
            aria-pressed={index === selected}
            onClick={() => onSelect(index)}
            className={`h-7.5 rounded-full px-3.5 whitespace-nowrap transition-colors max-sm:px-2.5 ${
              index === selected
                ? "bg-white text-ink shadow-[0_1px_4px_rgb(15_19_31/0.18)]"
                : "text-body"
            }`}
          >
            {DIRECTIONS[index]} · {day} {month}
          </button>
        );
      })}
    </span>
  );
}

export const PASSENGERS_ID = "passengers";

/** Scrolls to the passengers, where each one's bags are listed. */
export function showPassengers() {
  // Waits for the modal to close, because that moves the focus too.
  setTimeout(() => {
    const passengers = document.getElementById(PASSENGERS_ID);
    passengers?.focus({ preventScroll: true });
    passengers?.scrollIntoView({
      block: "center",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  });
}

interface PassengersProps {
  booking: Booking;
  /** Seats on the flight being shown. */
  seats: FlightSeats;
  changes: BookingChanges;
}

function Passengers({ booking, seats, changes }: PassengersProps) {
  const seatsHref = `${bookingHref(booking)}/seats`;
  const canChange = isUpcoming(booking);

  return (
    <Panel
      title="Passengers"
      note={
        canChange && (
          <Link
            href={seatsHref}
            className="flex items-center gap-1.5 text-sm text-brand-text"
          >
            Select seat
            <ChevronRight aria-hidden="true" className="size-3.5" />
          </Link>
        )
      }
    >
      <div className={`${panelCard} px-3 py-1.5`}>
        <ul>
          {booking.passengers.map((passenger, index) => {
            const seat = seats[index];
            const requestedName = changes.nameRequests[passenger.id];
            const extraBags = changes.extraBags[index];
            const { checkedBag } = booking;
            return (
              <li
                key={passenger.id}
                className="flex min-h-[50px] flex-wrap items-center gap-x-2 gap-y-1 py-1.5"
              >
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-canvas">
                  <PersonIcon className="h-3" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{passenger.fullName}</p>
                  <p className="mt-0.5 text-[13px] whitespace-nowrap text-muted">
                    {typeName(passenger.type)}
                    <Dot />
                    {passenger.gender}
                    <Dot />
                    {seat ? (
                      `Seat ${seat}`
                    ) : canChange ? (
                      <Link
                        href={seatsHref}
                        className="text-brand-text underline underline-offset-2"
                      >
                        Select seat
                        <span className="sr-only">
                          {" "}
                          for {passenger.fullName}
                        </span>
                      </Link>
                    ) : (
                      "No seat"
                    )}
                  </p>
                  {canChange && requestedName && (
                    <p className="mt-0.5 text-[13px] text-notice-text">
                      Name correction requested: {requestedName}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-1.5 text-[13px] text-body max-sm:w-full max-sm:pl-9">
                  <Bags
                    cabinBagKg={booking.cabinBagKg}
                    checkedBag={
                      checkedBag && {
                        ...checkedBag,
                        count: checkedBag.count + extraBags,
                      }
                    }
                    showCount
                  />
                </div>
                {canChange && (
                  // Turn this into a link when the passenger page exists.
                  <button
                    type="button"
                    disabled
                    title="The passenger page isn't built yet"
                    aria-label={`View ${passenger.fullName}`}
                    className="flex size-6 items-center justify-center text-body max-sm:hidden"
                  >
                    <ChevronRight aria-hidden="true" className="size-4" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
        {canChange && (
          <p className="mt-1.5 mb-1 flex items-center gap-1.5 rounded-xl bg-notice-soft px-2.5 py-2 text-[13px] font-medium text-notice-text">
            <TriangleAlert
              aria-hidden="true"
              className="size-3.5 shrink-0 text-notice"
            />
            Check that these names match the passports.
          </p>
        )}
      </div>
    </Panel>
  );
}

interface TripDetailsProps {
  booking: Booking;
  seats: FlightSeats[];
  changes: BookingChanges;
}

/** The flights in one direction, and who sits where on them. */
export function TripDetails({ booking, seats, changes }: TripDetailsProps) {
  const [direction, setDirection] = useState(0);
  const journeys = bookingJourneys(booking);
  const journey = journeys[direction];

  return (
    <>
      <Panel
        title="Your Itinerary"
        note={
          journeys.length > 1 && (
            <DirectionSwitch
              journeys={journeys}
              selected={direction}
              onSelect={setDirection}
            />
          )
        }
      >
        <div className={`${panelCard} p-3`}>
          <JourneyHeading journey={journey} isReturn={direction === 1} />
          <JourneyTimeline journey={journey} cabin={booking.cabin} />
        </div>
      </Panel>
      <ScrollTarget id={PASSENGERS_ID}>
        <Passengers
          booking={booking}
          seats={seats[direction]}
          changes={changes}
        />
      </ScrollTarget>
    </>
  );
}
