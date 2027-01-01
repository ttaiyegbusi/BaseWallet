"use client";

import { LoaderCircle, Radar } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useState,
} from "react";
import { GlassTabs } from "@/components/glass/glass-tabs";
import { fieldCard } from "@/features/search/components/field";
import { FolderTabs } from "@/features/search/components/folder-tabs";
import { RouteField } from "@/features/search/components/route-field";
import type { FieldId, FlightRow } from "@/features/search/form";
import { moveToPage, useArrival } from "@/features/trips/move";
import type { Day } from "../types";
import { useFoundFlights } from "../use-found-flights";
import { loadWorld } from "../world";
import "../tracker.css";
import { FoundFlight } from "./found-flight";
import { SmoothHeight } from "./smooth-height";
import { flightHref } from "./tracker-link";

type SearchBy = "number" | "route";

const SEARCHES: { id: SearchBy; name: string }[] = [
  { id: "number", name: "Flight number" },
  { id: "route", name: "Route" },
];
const DAYS: { id: Day; content: string }[] = [
  { id: -1, content: "Yesterday" },
  { id: 0, content: "Today" },
  { id: 1, content: "Tomorrow" },
];
const NO_ROUTE: FlightRow = { id: 0, from: null, to: null, date: null };

function findHref(
  by: SearchBy,
  typed: string,
  { from, to }: FlightRow,
  day: Day,
): string | null {
  const number = typed.trim();
  const query = new URLSearchParams({ day: String(day) });
  if (by === "number") {
    if (number.length < 2) return null;
    query.set("number", number);
  } else {
    if (!from || !to) return null;
    query.set("from", from);
    query.set("to", to);
  }
  return `/api/tracked-flights?${query}`;
}

/** The box that finds a flight while the user types. */
export function TrackerStart({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [by, setBy] = useState<SearchBy>("number");
  const [typed, setTyped] = useState("");
  const [route, setRoute] = useState(NO_ROUTE);
  const [day, setDay] = useState<Day>(0);
  const [openField, setOpenField] = useState<FieldId | null>(null);
  const href = findHref(by, typed, route, day);
  const { found, foundAt, isLoading } = useFoundFlights(href);
  const flights = Array.isArray(found) ? found : [];

  // The first flight is ready to open, until another is pointed at.
  const [pointed, setPointed] = useState({ href, index: 0 });
  const activeIndex =
    pointed.href === href ? Math.min(pointed.index, flights.length - 1) : 0;
  const active = isLoading ? undefined : flights.at(activeIndex);

  useArrival();
  // The globe is large, so it is fetched before it is asked for.
  useEffect(() => void loadWorld().catch(() => {}), []);
  const nextHref = active && flightHref(active);
  useEffect(() => {
    if (nextHref) router.prefetch(nextHref);
  }, [router, nextHref]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (nextHref) moveToPage("to-map", () => router.push(nextHref));
  }

  function handleKeyDown(event: KeyboardEvent) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step || flights.length === 0) return;
    event.preventDefault();
    const index = (activeIndex + step + flights.length) % flights.length;
    setPointed({ href, index });
  }

  /** Fills in one end, and opens the other if it is still empty. */
  function changeRoute(field: FieldId, change: Partial<FlightRow>) {
    const next = { ...route, ...change };
    setRoute(next);
    setOpenField(
      !next.to ? `to-${route.id}` : !next.from ? `from-${route.id}` : null,
    );
  }

  let message = "Type a flight number, such as VS412, or an airline.";
  if (by === "route") message = "Choose where the flight leaves and lands.";
  if (found === "failed") {
    message = "We couldn't look for flights. Check your connection.";
  } else if (found) {
    const count =
      flights.length === 1 ? "1 flight" : `${flights.length} flights`;
    message = flights.length
      ? `${count} found`
      : "No flights found for that day.";
  }

  return (
    <div className="tracker-search mx-auto max-w-[860px] pt-4 sm:pt-5">
      <form aria-label="Find a flight" onSubmit={handleSubmit}>
        <FolderTabs
          label="Search by"
          tabs={SEARCHES}
          value={by}
          onChoose={setBy}
        />
        <div className="rounded-3xl rounded-tl-none border-[6px] border-brand-faint bg-white p-2.5">
          <div className="flex gap-2.5 max-md:flex-col">
            {by === "number" ? (
              <label
                className={`${fieldCard} flex min-w-0 flex-1 cursor-text flex-col gap-1.5 px-4 py-[13px] ring-brand transition-shadow focus-within:ring-1`}
              >
                <span className="text-xs leading-4 text-body">
                  Flight number
                </span>
                <input
                  value={typed}
                  onChange={(event) => setTyped(event.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="VS412"
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  maxLength={30}
                  className="h-5 w-full bg-transparent text-base font-medium text-ink outline-none placeholder:font-normal placeholder:text-muted sm:text-sm"
                />
              </label>
            ) : (
              <RouteField
                row={route}
                className="min-w-0 flex-1"
                menuFor={(field) => ({
                  isOpen: openField === field,
                  onOpenChange: (isOpen) =>
                    setOpenField((current) =>
                      isOpen ? field : current === field ? null : current,
                    ),
                })}
                onChange={changeRoute}
                onSwap={() =>
                  setRoute({ ...route, from: route.to, to: route.from })
                }
              />
            )}
            <div
              className={`${fieldCard} flex items-center p-3.5 max-md:p-1.5`}
            >
              <GlassTabs
                label="Day it leaves"
                tabs={DAYS}
                chosen={day}
                onChoose={setDay}
                height={32}
                inset={4}
                className="w-full text-sm font-medium [--bar:#fff]"
                tabClass="px-3.5 whitespace-nowrap max-md:flex-1"
                chosenClass="text-brand"
                otherClass="text-body"
                restClass="bg-brand-soft"
              />
            </div>
          </div>

          <SmoothHeight>
            {flights.length > 0 && (
              <ul
                key={href}
                aria-label="Flights found"
                className={`max-h-[238px] overflow-y-auto overscroll-contain pt-2.5 transition-opacity ${isLoading ? "opacity-50" : ""}`}
              >
                {flights.map((flight, index) => (
                  <FoundFlight
                    key={flight.id}
                    flight={flight}
                    now={foundAt}
                    index={index}
                    isActive={!isLoading && index === activeIndex}
                    onPoint={() => setPointed({ href, index })}
                  />
                ))}
              </ul>
            )}
          </SmoothHeight>

          <div className="mt-2.5 flex items-center justify-between gap-3 max-sm:flex-col max-sm:items-stretch">
            <p
              role="status"
              className="flex items-center gap-2 px-1.5 text-[13px] text-body"
            >
              {isLoading && (
                <LoaderCircle
                  aria-hidden="true"
                  className="size-3.5 animate-spin text-brand motion-reduce:animate-none"
                />
              )}
              {message}
            </p>
            <button
              type="submit"
              disabled={!active}
              className="flex h-9 shrink-0 items-center justify-center gap-2 rounded-full bg-brand px-3.5 text-sm font-medium text-white transition duration-150 active:scale-95 disabled:scale-100 disabled:bg-panel disabled:text-seat-taken max-sm:h-11"
            >
              Track flight
              <Radar aria-hidden="true" className="size-4" />
            </button>
          </div>
        </div>
      </form>
      {children}
    </div>
  );
}
