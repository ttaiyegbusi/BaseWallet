import { useEffect, useState } from "react";
import type { DayFares } from "@/features/flights/types";

/** Fares already asked for, so a calendar opens with them the next time. */
const loaded = new Map<string, DayFares>();

async function load(href: string): Promise<DayFares> {
  const response = await fetch(href);
  if (!response.ok) throw new Error(`Fares answered ${response.status}`);
  const fares: DayFares = await response.json();
  loaded.set(href, fares);
  return fares;
}

/** The fares, null while they load, or "failed". */
export function useDayFares(
  href: string | undefined,
): DayFares | "failed" | null {
  const [answer, setAnswer] = useState<{
    href: string;
    fares: DayFares | "failed";
  } | null>(null);

  useEffect(() => {
    if (!href || loaded.has(href)) return;
    let isCurrent = true;
    load(href)
      .catch(() => "failed" as const)
      .then((fares) => isCurrent && setAnswer({ href, fares }));
    return () => {
      isCurrent = false;
    };
  }, [href]);

  if (!href) return null;
  return loaded.get(href) ?? (answer?.href === href ? answer.fares : null);
}
