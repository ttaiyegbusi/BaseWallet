import {
  ChevronDown,
  type LucideIcon,
  Plane,
  Radar,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { AccountMenu } from "./account-menu";
import { Flag } from "./flag";
import { Logo } from "./logo";
import { PlannerLink } from "@/features/trips/components/planner-link";

type Section = "Flights" | "Trip Planner";

// Flight Tracker becomes a link once the page behind it exists.
const NAV_LINKS: { name: Section; href: string; Icon: LucideIcon }[] = [
  { name: "Flights", href: "/", Icon: Plane },
  { name: "Trip Planner", href: "/trip-planner", Icon: Sparkles },
];
const NAV_ITEM = "flex h-8 items-center gap-2 rounded-full px-2.5";

interface SiteHeaderProps {
  /** Hidden while the user fills in a form. */
  showNav?: boolean;
  /** The part of the app the page belongs to. */
  section?: Section;
}

export function SiteHeader({
  showNav = true,
  section = "Flights",
}: SiteHeaderProps) {
  return (
    <header className="site-header relative flex h-17 items-center justify-between bg-white px-4 lg:pr-7 lg:pl-11">
      <Link href="/" className="rounded-sm">
        <Logo />
      </Link>
      {showNav && (
        <div className="absolute left-1/2 hidden -translate-x-[calc(50%+23px)] gap-2 text-sm font-medium text-muted lg:flex">
          {NAV_LINKS.map(({ name, href, Icon }) => {
            const NavLink = name === "Trip Planner" ? PlannerLink : Link;
            return (
              <NavLink
                key={name}
                href={href}
                className={`${NAV_ITEM} transition-colors ${name === section ? "bg-brand-soft text-brand" : "hover:bg-canvas"}`}
              >
                <Icon aria-hidden="true" className="size-[18px]" />
                {name}
              </NavLink>
            );
          })}
          <span className={NAV_ITEM}>
            <Radar aria-hidden="true" className="size-[18px]" />
            Flight Tracker
          </span>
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
        <AccountMenu />
      </div>
    </header>
  );
}
