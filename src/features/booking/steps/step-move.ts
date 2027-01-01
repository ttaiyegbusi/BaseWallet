"use client";

import { useLayoutEffect } from "react";
import { moveEnd, moveToPage, useArrival } from "@/features/trips/move";
import { setPlayStep } from "./step-back-button";
import { readStep, type StepPlace, wayBetween } from "./step-path";
import "./step-move.css";

/*
 * Parts of a page marked with data-step keep their place in the booking when
 * the step changes. The same part on both pages turns into the other one:
 *
 * - data-step="flight": the chosen flight. data-step-for has its booking
 *   reference on pages with more than one.
 * - data-step-journey: one of its journeys, by number. The times and cities
 *   travel on their own, so the text never stretches.
 * - data-step="main": what only this step has. It makes way for the next one.
 *
 * step-move.css says how each part moves.
 */

/** The step on the screen. */
let shown: StepPlace | null = null;
/** The screen stands still for a moment, so nothing else can start. */
let isWaiting = false;
/** Tells an old move that a newer one has taken over. */
let moves = 0;
/** How far down the list was when a flight on it was pressed. */
let pressedAt: { reference?: string; y: number } | null = null;
/** The parts that have a name for the move on the screen. */
let named = new Map<string, HTMLElement>();

function isInView(element: Element): boolean {
  const { top, bottom, width } = element.getBoundingClientRect();
  return width > 0 && bottom > 0 && top < innerHeight;
}

function clearNames() {
  for (const element of named.values())
    for (const property of ["name", "class"])
      element.style.removeProperty(`view-transition-${property}`);
  named = new Map();
}

/**
 * Names the parts that can be seen. The others would fly in from, or out to,
 * somewhere off the screen.
 */
function nameParts(reference: string | undefined, isNew: boolean) {
  const before = new Set(named.keys());
  clearNames();
  // A pop-up covers the parts, so the page fades with it.
  if (document.querySelector("dialog[open]")) return;

  const name = (part: string, element: Element, group = "none") => {
    if (!(element instanceof HTMLElement) || named.has(part)) return;
    element.style.setProperty("view-transition-name", `step-${part}`);
    element.style.setProperty("view-transition-class", group);
    named.set(part, element);
  };

  for (const element of document.querySelectorAll<HTMLElement>("[data-step]")) {
    const { step, stepFor } = element.dataset;
    if (!step || !isInView(element)) continue;
    if (stepFor && stepFor !== reference) continue;
    name(step === "main" ? (isNew ? "enter" : "leave") : step, element);
    if (step !== "flight") continue;
    // Without its card on the page before, a journey arrives inside the card.
    if (isNew && !before.has("flight")) continue;
    for (const journey of element.querySelectorAll<HTMLElement>(
      "[data-step-journey]",
    )) {
      journey
        .querySelectorAll<HTMLElement>("[data-journey-part]")
        .forEach((part, index) => {
          const key = `journey-${journey.dataset.stepJourney}-${index}`;
          if (isInView(part) && (!isNew || before.has(key)))
            name(
              key,
              part,
              part.dataset.journeyPart === "line"
                ? "step-ride step-line"
                : "step-ride",
            );
        });
    }
  }
}

/** Scrolls the list back to where the flight was pressed, or else finds it. */
function showFlight(reference: string | undefined) {
  if (pressedAt && pressedAt.reference === reference) scrollTo(0, pressedAt.y);
  const card = [
    ...document.querySelectorAll<HTMLElement>("[data-step-for]"),
  ].find(
    (element) =>
      element.dataset.stepFor === reference && element.offsetWidth > 0,
  );
  if (card && !isInView(card)) card.scrollIntoView({ block: "center" });
}

/**
 * Plays the move from the step on the screen to the one at `href`. Returns
 * false, without going there, if there is no move between them.
 */
export function playStepMove(href: string, go: () => void): boolean {
  const to = readStep(href);
  const way = wayBetween(shown, to);
  if (!way || !document.startViewTransition) return false;
  // A second press of the button that is already on its way.
  if (isWaiting) return true;

  const reference = to?.reference ?? shown?.reference;
  const isStill = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (shown?.index === 0) pressedAt = { reference, y: scrollY };
  isWaiting = true;
  if (!isStill) nameParts(reference, false);
  const move = ++moves;
  moveToPage(way, go, () => {
    isWaiting = false;
    if (to?.index === 0) showFlight(reference);
    if (!isStill) nameParts(reference, true);
  });
  void moveEnd().then(() => {
    if (move !== moves) return;
    isWaiting = false;
    clearNames();
  });
  return true;
}

/** Goes on a step's page, once the step can be seen. */
export function StepArrival() {
  useLayoutEffect(() => {
    shown = readStep(location.pathname);
    // The address has already changed here, so the page can't stay behind.
    setPlayStep((path, go) => !isWaiting && playStepMove(path, go));
    return () => {
      shown = null;
      setPlayStep(null);
    };
  }, []);
  useArrival();
  return null;
}
