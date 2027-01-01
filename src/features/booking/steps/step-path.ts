/** The last part of each step's address, after the list of flights. */
const PAGES = ["details", "travellers", "seats", "review"];

export interface StepPlace {
  /** 0 is the list of flights. */
  index: number;
  /** Missing on the list, where no flight is chosen yet. */
  reference?: string;
}

/** The booking step at an address, or null for any other page. */
export function readStep(href: string): StepPlace | null {
  const [path] = href.split(/[?#]/);
  if (path === "/flights") return { index: 0 };
  const [, reference, page] = /^\/booking\/([^/]+)\/([^/]+)$/.exec(path) ?? [];
  const index = PAGES.indexOf(page);
  return index === -1 ? null : { index: index + 1, reference };
}

export type StepMove = "step-forward" | "step-back";

export function wayBetween(
  from: StepPlace | null,
  to: StepPlace | null,
): StepMove | null {
  if (!from || !to || from.index === to.index) return null;
  return to.index > from.index ? "step-forward" : "step-back";
}
