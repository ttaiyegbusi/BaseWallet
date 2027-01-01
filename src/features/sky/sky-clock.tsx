"use client";

import { Moon, Sun, Sunrise, Sunset } from "lucide-react";
import { useEffect, useState } from "react";
import { GlassTabs } from "@/components/glass/glass-tabs";
import { isSky, type Sky, SKY_PARAM, skyAt } from "./time-of-day";

const CHECK_EVERY_MS = 60_000;

const CHOICES = [
  { id: "now", name: "Now" },
  { id: "sunrise", name: "Sunrise", Icon: Sunrise },
  { id: "day", name: "Day", Icon: Sun },
  { id: "sunset", name: "Sunset", Icon: Sunset },
  { id: "night", name: "Night", Icon: Moon },
] as const;

/**
 * Keeps the sky on time while the page is open. With `?sky=` in the address, it
 * also shows a bar to look at the other times of day. Visitors don't see it.
 */
export function SkyClock() {
  const [chosen, setChosen] = useState<Sky | "now">("now");
  const [hasBar, setHasBar] = useState(false);

  useEffect(() => {
    const asked = new URLSearchParams(location.search).get(SKY_PARAM);
    if (asked === null) return;
    // Only the browser knows the address, as the page is built ahead of time.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHasBar(true);
    if (isSky(asked)) setChosen(asked);
  }, []);

  useEffect(() => {
    const update = () => {
      document.documentElement.dataset.sky =
        chosen === "now" ? skyAt(new Date()) : chosen;
    };
    // The address is read above, so its sky must not be replaced before then.
    const asked = new URLSearchParams(location.search).get(SKY_PARAM);
    if (chosen !== "now" || hasBar || !isSky(asked)) update();
    const timer = setInterval(update, CHECK_EVERY_MS);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [chosen, hasBar]);

  if (!hasBar) return null;
  return (
    <div className="fixed inset-x-0 bottom-5 z-40 flex justify-center">
      <GlassTabs
        label="Preview the sky"
        tabs={CHOICES.map((choice) => ({
          id: choice.id,
          content: (
            <span className="flex items-center gap-1.5">
              {"Icon" in choice && (
                <choice.Icon
                  aria-hidden="true"
                  className="size-4 max-sm:hidden"
                />
              )}
              {choice.name}
            </span>
          ),
        }))}
        chosen={chosen}
        onChoose={setChosen}
        height={36}
        inset={4}
        className="bg-(--bar) text-sm font-medium shadow-pill [--bar:#fff]"
        tabClass="px-3 max-sm:px-2.5 max-sm:text-[13px]"
        chosenClass="text-brand"
        otherClass="text-body"
        restClass="bg-brand-soft"
      />
    </div>
  );
}
