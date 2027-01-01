import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { AccountMenu } from "./account-menu";
import { Flag } from "./flag";
import { Logo } from "./logo";
import { HeaderTabs, type Section } from "./header-tabs/header-tabs";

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
    <header
      data-step="header"
      className="site-header relative flex h-17 items-center justify-between bg-white px-4 lg:pr-7 lg:pl-11"
    >
      <Link href="/" className="rounded-sm">
        <Logo />
      </Link>
      {showNav && <HeaderTabs section={section} />}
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
