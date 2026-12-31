"use client";

import { type LucideIcon, Plane, Radar, Sparkles } from "lucide-react";
import { useMotionValueEvent, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useSyncExternalStore,
} from "react";
import { PlannerLink } from "@/features/trips/components/planner-link";
import { arriveOnPage, leavePage } from "./change-page";
import { isPlaced, lift, moveTo, onPlaced, press } from "./glass";
import { GlassPill } from "./glass-pill";
import "./header-tabs.css";

export type Section = "Flights" | "Trip Planner";

// Flight Tracker becomes a link once the page behind it exists.
const TABS: { name: string; href?: string; Icon: LucideIcon }[] = [
  { name: "Flights", href: "/", Icon: Plane },
  { name: "Trip Planner", href: "/trip-planner", Icon: Sparkles },
  { name: "Flight Tracker", Icon: Radar },
];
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
  const barRef = useRef<HTMLDivElement>(null);
  const isStill = useReducedMotion() ?? false;
  // Until the tabs are measured, the chosen one is coloured in by itself.
  const hasGlass = useSyncExternalStore(onPlaced, isPlaced, () => false);

  const flowTo = useCallback(
    (name: string) => {
      const tab = barRef.current?.querySelector<HTMLElement>(
        `[data-tab="${name}"]`,
      );
      // Small screens hide the tabs.
      if (!tab?.offsetWidth) return;
      const start = tab.offsetLeft;
      moveTo({ name, start, end: start + tab.offsetWidth }, isStill);
    },
    [isStill],
  );

  // The bar shows while the glass is up, even if the pointer has left.
  const showLift = useCallback(() => {
    barRef.current?.toggleAttribute("data-lifted", lift.get() > 0.05);
  }, []);
  useMotionValueEvent(lift, "change", showLift);

  useLayoutEffect(() => {
    showLift();
    flowTo(section);
    arriveOnPage();
  }, [section, flowTo, showLift]);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    // The font or the window can change the size of the tabs.
    let width = bar.offsetWidth;
    const observer = new ResizeObserver(() => {
      if (bar.offsetWidth === width) return;
      width = bar.offsetWidth;
      flowTo(section);
    });
    observer.observe(bar);
    return () => observer.disconnect();
  }, [section, flowTo]);

  return (
    <nav
      ref={barRef}
      aria-label="Main"
      className={`header-tabs tab-bar ${ROW} absolute left-1/2 hidden -translate-x-[calc(50%+23px)] rounded-full text-muted lg:flex`}
    >
      {TABS.map(({ name, href, Icon }) => {
        if (!href)
          return (
            <span key={name} data-tab={name} className={TAB}>
              <TabContent name={name} Icon={Icon} />
            </span>
          );
        const isChosen = name === section;
        const TabLink = name === "Trip Planner" ? PlannerLink : Link;
        return (
          <TabLink
            key={name}
            href={href}
            data-tab={name}
            aria-current={isChosen ? "page" : undefined}
            onPointerDown={isStill ? undefined : press}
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
        <GlassPill>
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
