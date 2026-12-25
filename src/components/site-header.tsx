import {
  ChevronDown,
  CircleUserRound,
  Plane,
  Radar,
  Sparkles,
} from "lucide-react";
import Image from "next/image";
import { Flag } from "./flag";
import { Logo } from "./logo";

// These become links once the pages behind them exist.
const NAV_ITEMS = [
  { name: "Flights", Icon: Plane, isCurrent: true },
  { name: "Trip Planner", Icon: Sparkles, isCurrent: false },
  { name: "Flight Tracker", Icon: Radar, isCurrent: false },
];

interface SiteHeaderProps {
  /** Hidden while the user fills in a form. */
  showNav?: boolean;
  account?: "avatar" | "sign-in" | "sign-in-with-icon";
}

export function SiteHeader({
  showNav = true,
  account = "avatar",
}: SiteHeaderProps) {
  return (
    <header className="relative flex h-17 items-center justify-between bg-white px-4 lg:pr-7 lg:pl-11">
      <Logo />
      {showNav && (
        <div className="absolute left-1/2 hidden -translate-x-[calc(50%+23px)] gap-2 text-sm font-medium text-muted lg:flex">
          {NAV_ITEMS.map(({ name, Icon, isCurrent }) => (
            <span
              key={name}
              className={`flex h-8 items-center gap-2 rounded-full px-2.5 ${isCurrent ? "bg-brand-soft text-brand" : ""}`}
            >
              <Icon aria-hidden="true" className="size-[18px]" />
              {name}
            </span>
          ))}
        </div>
      )}
      <div className="flex items-center gap-2 text-sm font-medium text-body">
        <span className="hidden h-8 items-center gap-1.5 rounded-full bg-canvas px-2.5 sm:flex">
          <Flag country="GB" className="size-[19px]" />
          EN
        </span>
        <span className="flex h-8 items-center gap-2 rounded-full bg-canvas px-3">
          NGN
          <ChevronDown aria-hidden="true" className="size-4" />
        </span>
        {account === "avatar" ? (
          <Image
            src="/sample-avatar.png"
            alt="Your account"
            width={33}
            height={33}
            className="rounded-full"
          />
        ) : (
          // Turn this into a link when the sign-in page exists.
          <span className="flex h-8 items-center gap-1.5 rounded-full bg-brand px-3 text-white">
            {account === "sign-in-with-icon" && (
              <CircleUserRound aria-hidden="true" className="size-[18px]" />
            )}
            Sign in
          </span>
        )}
      </div>
    </header>
  );
}
