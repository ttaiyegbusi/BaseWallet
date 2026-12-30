"use client";

import { MapPin, Plus, Send, Sparkles } from "lucide-react";
import { AnimatePresence } from "motion/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, useEffect, useReducer, useState } from "react";
import { useBookingDraft } from "@/features/booking/draft-provider";
import { AIRPORTS } from "@/features/flights/places";
import {
  MAX_FLIGHTS,
  readFlexibleSearch,
  resultsHref,
  writeSearch,
} from "@/features/flights/search";
import type { AirportCode } from "@/features/flights/types";
import {
  EMPTY_FORM,
  type FieldId,
  formFor,
  type MenuFor,
  nextField,
  readForm,
  rowsInUse,
  type SearchAction,
  type SearchForm,
  searchReducer,
} from "../form";
import { fareRequest } from "../fares";
import { CabinField } from "./cabin-field";
import { fieldPill } from "./field";
import { FlightFields } from "./flight-fields";
import { BagsField, TravellersField } from "./group-fields";
import { Reveal } from "./reveal";
import { SlidingRow } from "./sliding-row";
import { TripTabs } from "./trip-tabs";

const HOME_AIRPORT: AirportCode = "LOS";
const POPULAR: AirportCode[] = ["LHR", "ACC", "DXB", "NBO"];

export function SearchBox({ start = EMPTY_FORM }: { start?: SearchForm }) {
  const router = useRouter();
  const { updateDraft } = useBookingDraft();
  const [form, dispatch] = useReducer(searchReducer, start);
  const { trip } = form;
  const rows = rowsInUse(form);
  const search = readForm(form);
  const isMultiCity = trip === "multi-city";

  // Lets the loading page show the moment Search is pressed.
  useEffect(() => router.prefetch("/flights"), [router]);

  const [openField, setOpenField] = useState<FieldId | null>(null);

  const menuFor: MenuFor = (field) => ({
    isOpen: openField === field,
    // Closing one menu must not close another that has just opened.
    onOpenChange: (isOpen) =>
      setOpenField((current) =>
        isOpen ? field : current === field ? null : current,
      ),
  });

  /** Fills in a field and opens the next one that is still empty. */
  function fillIn(field: FieldId, action: SearchAction) {
    dispatch(action);
    setOpenField(nextField(searchReducer(form, action), field));
  }

  /** The cabin has two places, and only the one on show can open. */
  const cabinField = (asPill: boolean) => (
    <CabinField
      asPill={asPill}
      value={form.cabin}
      menu={{
        ...menuFor("cabin"),
        isOpen: openField === "cabin" && asPill === isMultiCity,
      }}
      onChoose={(cabin) => fillIn("cabin", { type: "chooseCabin", cabin })}
    />
  );

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!search) return;
    // Filters and dates picked on earlier results don't belong to this search.
    updateDraft(({ shownSearches }) => ({
      departDate: null,
      filters: null,
      // The same search again shows the loading page again.
      shownSearches: shownSearches.filter(
        (text) => text !== writeSearch(search),
      ),
    }));
    router.push(resultsHref(search));
  }

  return (
    <>
      <form
        aria-label="Search flights"
        onSubmit={handleSubmit}
        className="mx-auto max-w-[957px]"
      >
        <TripTabs
          value={trip}
          onChoose={(next) => dispatch({ type: "chooseTrip", trip: next })}
        />

        <div className="rounded-3xl rounded-tl-none border-[6px] border-brand-faint bg-white p-2.5">
          <AnimatePresence initial={false}>
            {rows.map((row, index) => (
              <SlidingRow key={row.id}>
                <div className="pb-2.5">
                  <FlightFields
                    trip={trip}
                    row={row}
                    number={index + 1}
                    earliest={
                      rows.slice(0, index).findLast(({ date }) => date !== null)
                        ?.date
                    }
                    returnDate={form.returnDate}
                    canRemove={isMultiCity && rows.length > 2}
                    cabin={index === 0 && cabinField(false)}
                    menuFor={menuFor}
                    faresFor={(flight) => (today) =>
                      fareRequest(form, row, flight, today)
                    }
                    onChange={(field, change) =>
                      fillIn(field, { type: "changeRow", index, change })
                    }
                    onSwap={() => dispatch({ type: "swap", index })}
                    onRemove={() => dispatch({ type: "removeFlight", index })}
                    onChooseReturn={(date) =>
                      fillIn("return", { type: "chooseReturnDate", date })
                    }
                  />
                </div>
              </SlidingRow>
            ))}
          </AnimatePresence>

          <div className="flex flex-wrap items-center gap-x-2 sm:gap-y-2">
            <TravellersField
              value={form.group}
              menu={menuFor("travellers")}
              onChange={(group) => dispatch({ type: "changeGroup", group })}
              onDone={(group) =>
                fillIn("travellers", { type: "changeGroup", group })
              }
            />
            <BagsField
              value={form.checkedBags}
              menu={menuFor("bags")}
              onChange={(checkedBags) =>
                dispatch({ type: "changeBags", checkedBags })
              }
              onDone={(checkedBags) =>
                fillIn("bags", { type: "changeBags", checkedBags })
              }
            />
            {/* No room for the cabin beside a flight in Multi City. On a phone
                these get a line of their own. */}
            <div className="max-sm:order-first max-sm:w-full">
              <Reveal
                isShown={isMultiCity}
                shownClass="grid-rows-[1fr] sm:grid-cols-[1fr]"
                hiddenClass="grid-rows-[0fr] sm:grid-cols-[0fr] sm:grid-rows-[1fr]"
              >
                <div className="flex items-center gap-2 max-sm:pb-2.5">
                  {cabinField(true)}
                  <button
                    type="button"
                    disabled={rows.length >= MAX_FLIGHTS}
                    onClick={() => dispatch({ type: "addFlight" })}
                    className="flex h-9 items-center gap-1.5 px-2 text-sm font-medium whitespace-nowrap text-brand-text transition-colors disabled:text-muted"
                  >
                    <Plus aria-hidden="true" className="size-4" />
                    Add flight
                  </button>
                </div>
              </Reveal>
            </div>
            <button
              type="submit"
              disabled={!search}
              className="ml-auto flex h-9 items-center justify-center gap-2 rounded-full bg-brand px-3.5 text-sm font-medium text-white transition-colors disabled:bg-panel disabled:text-seat-taken max-sm:mt-2 max-sm:h-11 max-sm:w-full"
            >
              Search
              <Send aria-hidden="true" className="size-4" />
            </button>
          </div>
        </div>
      </form>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm font-medium text-body">
        <p
          id="popular"
          className="rounded-full bg-white/80 px-2 py-1 font-normal max-sm:mx-16 max-sm:w-full max-sm:text-center"
        >
          Popular from {AIRPORTS[HOME_AIRPORT].city}
        </p>
        <ul aria-labelledby="popular" className="contents">
          {POPULAR.map((code) => (
            <li key={code}>
              <button
                type="button"
                onClick={() =>
                  fillIn(`to-${rows[0].id}`, {
                    type: "changeRow",
                    index: 0,
                    change: { from: HOME_AIRPORT, to: code },
                  })
                }
                className={fieldPill}
              >
                <MapPin aria-hidden="true" className="size-4" />
                {AIRPORTS[code].city}
              </button>
            </li>
          ))}
        </ul>
        <Link
          href="/trip-planner"
          className="flex h-9 items-center gap-1.5 rounded-full bg-brand-soft px-3 text-brand transition-colors hover:text-brand-text"
        >
          <Sparkles aria-hidden="true" className="size-4" />
          Plan the whole trip with AI
        </Link>
      </div>
    </>
  );
}

/** Starts with the search in the address, if there is one. */
export function SearchBoxFromAddress() {
  const text = useSearchParams().get("q") ?? "";
  const search = readFlexibleSearch(text);
  return <SearchBox key={text} start={search ? formFor(search) : undefined} />;
}
