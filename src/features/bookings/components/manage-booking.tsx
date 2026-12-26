import {
  Armchair,
  ArrowDownToLine,
  BellRing,
  BookX,
  ChevronRight,
  CircleUserRound,
  Clock9,
  Headset,
  Luggage,
  type LucideIcon,
  Plane,
  Share2,
} from "lucide-react";
import Link from "next/link";
import { Panel, panelCard } from "@/components/panel";
import { bookingHref, countWithoutSeat, isUpcoming } from "../bookings";
import type { FlightSeats } from "@/features/seats/rules";
import type { Booking } from "../types";

interface ActionProps {
  name: string;
  description: string;
  Icon: LucideIcon;
  /** Missing until the page exists. */
  href?: string;
  isDanger?: boolean;
}

function Action({ name, description, Icon, href, isDanger }: ActionProps) {
  const row = "flex min-h-16 w-full items-center gap-2.5 text-left";
  const content = (
    <>
      <Icon
        aria-hidden="true"
        className={`size-4 shrink-0 ${isDanger ? "text-danger" : "text-muted"}`}
      />
      <span className="flex-1">
        <span className="block font-medium">{name}</span>
        <span className="mt-0.5 block text-body">{description}</span>
      </span>
      <ChevronRight aria-hidden="true" className="size-4 text-body" />
    </>
  );
  return (
    <li className="border-line not-first:border-t">
      {href ? (
        <Link href={href} className={row}>
          {content}
        </Link>
      ) : (
        <button
          type="button"
          disabled
          title={`${name} isn't built yet`}
          className={row}
        >
          {content}
        </button>
      )}
    </li>
  );
}

function seatsNeeded(count: number): string {
  if (count === 0) return "Every passenger has a seat";
  return count === 1
    ? "1 passenger has no seat yet"
    : `${count} passengers have no seat yet`;
}

interface ManageBookingProps {
  booking: Booking;
  seats: FlightSeats[];
}

/** Everything the user can do. Less is offered once the trip is over. */
export function ManageBooking({ booking, seats }: ManageBookingProps) {
  const canChange = isUpcoming(booking);
  const isTicketed =
    booking.payment.status === "paid" && booking.status !== "cancelled";

  const buttons = [
    ...(isTicketed
      ? [{ name: "Download E-ticket", Icon: ArrowDownToLine }]
      : []),
    ...(canChange
      ? [
          { name: "Add to calendar", Icon: Clock9 },
          { name: "Share live link", Icon: Share2 },
          {
            name: "Get flight alerts in the app",
            Icon: BellRing,
            isPrimary: true,
          },
        ]
      : []),
  ];

  return (
    <Panel title="Manage Booking">
      <ul className={`${panelCard} px-3`}>
        {canChange && (
          <>
            <Action
              name="Select seats"
              description={seatsNeeded(countWithoutSeat(seats))}
              Icon={Armchair}
              href={`${bookingHref(booking)}/seats`}
            />
            <Action
              name="Add bags"
              description="Cheaper now than at the airport"
              Icon={Luggage}
            />
            <Action
              name="Change flight"
              description="Airline fees may apply"
              Icon={Plane}
            />
            <Action
              name="Request a name correction"
              description="Before check-in only"
              Icon={CircleUserRound}
            />
          </>
        )}
        <Action
          name="Contact support"
          description="Chat or call, any time"
          Icon={Headset}
        />
        {canChange && (
          <Action
            name="Cancel booking"
            description="See refund options"
            Icon={BookX}
            isDanger
          />
        )}
      </ul>
      {buttons.length > 0 && (
        <div className={`${panelCard} mt-1 flex flex-col gap-2 p-4`}>
          {buttons.map(({ name, Icon, isPrimary }) => (
            <button
              key={name}
              type="button"
              disabled
              title={`${name} isn't built yet`}
              className={`flex h-10 items-center justify-center gap-2 rounded-full font-medium ${
                isPrimary
                  ? "bg-brand text-white"
                  : "border border-line text-body"
              }`}
            >
              <Icon aria-hidden="true" className="size-[18px]" />
              {name}
            </button>
          ))}
        </div>
      )}
    </Panel>
  );
}
