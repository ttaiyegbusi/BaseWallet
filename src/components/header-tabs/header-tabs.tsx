"use client";

import { type LucideIcon, Plane, Radar, Sparkles } from "lucide-react";
import { useMotionValueEvent } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useLayoutEffect } from "react";
import { TrackerLink } from "@/features/tracker/components/tracker-link";
import { PlannerLink } from "@/features/trips/components/planner-link";
import { createGlass } from "../glass/glass";
import { GlassPill } from "../glass/glass-pill";
import { useGlass } from "../glass/use-glass";
import { arriveOnPage, leavePage } from "./change-page";
import "./header-tabs.css";

export type Section = "Flights" | "Trip Planner" | "Flight Tracker";

const TABS: { name: Section; href: string; Icon: LucideIcon }[] = [
  { name: "Flights", href: "/", Icon: Plane },
  { name: "Trip Planner", href: "/trip-planner", Icon: Sparkles },
  { name: "Flight Tracker", href: "/flight-tracker", Icon: Radar },
];
/** Tabs that play a move on the way back to their first page. */
const LINKS: Partial<Record<Section, typeof PlannerLink>> = {
  "Trip Planner": PlannerLink,
  "Flight Tracker": TrackerLink,
};
/** Every page has its own header, so the glass lives outside them to carry on. */
const glass = createGlass();

const ROW = "flex gap-1 p-1 text-sm font-medium";
const TAB = "flex h-8 items-center gap-2 rounded-full px-3 whitespace-nowrap";

function TabContent({ name, Icon }: { name: string; Icon: LucideIcon }) {
  return (
    <>
      <Icon aria-hidden="true" className="size-[18px]" />
      {name}
    </>
  );
}

/** The parts of the app, with a drop of glass that flows to the chosen one. */
export function HeaderTabs({ section }: { section: Section }) {
  const router = useRouter();
  const { barRef, hasGlass, isStill, flowTo } = useGlass<HTMLElement>(
    glass,
    section,
  );

  // The bar shows while the glass is up, even if the pointer has left.
  const showLift = useCallback(() => {
    barRef.current?.toggleAttribute("data-lifted", glass.lift.get() > 0.05);
  }, [barRef]);
  useMotionValueEvent(glass.lift, "change", showLift);

  useLayoutEffect(() => {
    showLift();
    arriveOnPage();
  }, [section, showLift]);

  return (
    <nav
      ref={barRef}
      aria-label="Main"
      className={`header-tabs tab-bar ${ROW} absolute left-1/2 hidden -translate-x-[calc(50%+23px)] rounded-full text-muted lg:flex`}
    >
      {TABS.map(({ name, href, Icon }) => {
        const isChosen = name === section;
        const TabLink = LINKS[name] ?? Link;
        return (
          <TabLink
            key={name}
            href={href}
            data-tab={name}
            aria-current={isChosen ? "page" : undefined}
            onPointerDown={isStill ? undefined : glass.press}
            onNavigate={(event) => {
              flowTo(name);
              // Pressed again on the way out, so the page comes back.
              if (isChosen) arriveOnPage();
              if (isChosen || isStill) return;
              event.preventDefault();
              leavePage(() => router.push(href));
            }}
            className={`${TAB} ${isChosen && !hasGlass ? "bg-brand-soft text-brand" : "transition-colors hover:text-body"}`}
          >
            <TabContent name={name} Icon={Icon} />
          </TabLink>
        );
      })}
      {hasGlass && (
        <GlassPill
          glass={glass}
          height={32}
          inset={4}
          restClass="bg-brand-soft"
        >
          <div className={`${ROW} text-brand`}>
            {TABS.map(({ name, Icon }) => (
              <span key={name} className={TAB}>
                <TabContent name={name} Icon={Icon} />
              </span>
            ))}
          </div>
        </GlassPill>
      )}
    </nav>
  );
}
