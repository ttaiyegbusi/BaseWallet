"use client";

import { type ReactNode, useState } from "react";
import { createGlass } from "./glass";
import { GlassPill } from "./glass-pill";
import { useGlass } from "./use-glass";

interface GlassTab<Id> {
  id: Id;
  content: ReactNode;
  isDisabled?: boolean;
  title?: string;
}

interface GlassTabsProps<Id> {
  label: string;
  tabs: GlassTab<Id>[];
  chosen: Id;
  onChoose: (id: Id) => void;
  /** The height of a tab, and the room around the tabs, in pixels. */
  height: number;
  inset: number;
  /** The bar. Its colour goes in --bar, so the glass can match it. */
  className: string;
  tabClass: string;
  /** The text of the chosen tab, and of the others. */
  chosenClass: string;
  otherClass: string;
  /** The highlight behind the chosen tab, while it rests. */
  restClass: string;
}

/** A bar of tabs, with a drop of glass that flows to the chosen one. */
export function GlassTabs<Id extends string | number>({
  label,
  tabs,
  chosen,
  onChoose,
  height,
  inset,
  className,
  tabClass,
  chosenClass,
  otherClass,
  restClass,
}: GlassTabsProps<Id>) {
  const [glass] = useState(createGlass);
  const { barRef, hasGlass, isStill } = useGlass<HTMLDivElement>(
    glass,
    String(chosen),
  );

  return (
    <div
      ref={barRef}
      role="group"
      aria-label={label}
      style={{ padding: inset }}
      className={`tab-bar relative flex rounded-full ${className}`}
    >
      {tabs.map(({ id, content, isDisabled, title }) => (
        <button
          key={id}
          type="button"
          data-tab={id}
          aria-pressed={id === chosen}
          disabled={isDisabled}
          title={title}
          onPointerDown={isStill ? undefined : glass.press}
          onClick={() => onChoose(id)}
          style={{ height }}
          // The glass brings the colours of the chosen tab with it.
          className={`rounded-full ${tabClass} ${
            id === chosen && !hasGlass
              ? `${chosenClass} ${restClass}`
              : otherClass
          }`}
        >
          {content}
        </button>
      ))}
      {hasGlass && (
        <GlassPill
          glass={glass}
          height={height}
          inset={inset}
          restClass={restClass}
        >
          <div style={{ padding: inset }} className={`flex ${chosenClass}`}>
            {tabs.map(({ id, content }) => (
              <span
                key={id}
                style={{ height }}
                className={`flex flex-col justify-center text-center ${tabClass}`}
              >
                {content}
              </span>
            ))}
          </div>
        </GlassPill>
      )}
    </div>
  );
}
