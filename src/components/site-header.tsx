import { ChevronDown, Plane, Radar, Sparkles } from "lucide-react";
import Image from "next/image";
import { Logo } from "./logo";

// These become links once the pages behind them exist.
const NAV_ITEMS = [
  { name: "Flights", Icon: Plane, isCurrent: true },
  { name: "Trip Planner", Icon: Sparkles, isCurrent: false },
  { name: "Flight Tracker", Icon: Radar, isCurrent: false },
];

function UnitedKingdomFlag() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className="size-[19px] rounded-full"
    >
      <path fill="#1f4fa3" d="M0 0h20v20H0z" />
      <path stroke="#fff" strokeWidth="4" d="m0 0 20 20M20 0 0 20" />
      <path stroke="#d3202f" strokeWidth="1.3" d="m0 0 20 20M20 0 0 20" />
      <path stroke="#fff" strokeWidth="6" d="M10 0v20M0 10h20" />
      <path stroke="#d3202f" strokeWidth="3.5" d="M10 0v20M0 10h20" />
    </svg>
  );
}

export function SiteHeader() {
  return (
    <header className="relative flex h-17 items-center justify-between bg-white px-4 lg:pr-7 lg:pl-11">
      <Logo />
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
      <div className="flex items-center gap-2 text-sm font-medium text-body">
        <span className="hidden h-8 items-center gap-1.5 rounded-full bg-canvas px-2.5 sm:flex">
          <UnitedKingdomFlag />
          EN
        </span>
        <span className="flex h-8 items-center gap-2 rounded-full bg-canvas px-3">
          NGN
          <ChevronDown aria-hidden="true" className="size-4" />
        </span>
        <Image
          src="/sample-avatar.png"
          alt="Your account"
          width={33}
          height={33}
          className="rounded-full"
        />
      </div>
    </header>
  );
}
