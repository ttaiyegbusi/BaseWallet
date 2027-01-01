"use client";

import { usePathname } from "next/navigation";
import { SiteHeader } from "../site-header";
import type { Section } from "./header-tabs";

const SECTIONS: Record<string, Section> = {
  "/trip-planner": "Trip Planner",
  "/flight-tracker": "Flight Tracker",
};

/** The header of the first pages. It stays while the page below changes. */
export function HomeHeader() {
  return <SiteHeader section={SECTIONS[usePathname()]} />;
}
