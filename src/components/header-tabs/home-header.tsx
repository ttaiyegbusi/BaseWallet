"use client";

import { usePathname } from "next/navigation";
import { SiteHeader } from "../site-header";

/** The header of the first pages. It stays while the page below changes. */
export function HomeHeader() {
  const isPlanner = usePathname() === "/trip-planner";
  return <SiteHeader section={isPlanner ? "Trip Planner" : "Flights"} />;
}
