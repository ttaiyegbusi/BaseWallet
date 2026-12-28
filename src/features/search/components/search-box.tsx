"use client";

import { MapPin, Plus, Send, Sparkles } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, useReducer } from "react";
import { useBookingDraft } from "@/features/booking/draft-provider";
import { AIRPORTS } from "@/features/flights/places";
import {
  MAX_FLIGHTS,
  readSearch,
  resultsHref,
} from "@/features/flights/search";
import type { AirportCode, Cabin } from "@/features/flights/types";
import {
  EMPTY_FORM,
  formFor,
  readForm,
  rowsInUse,
  type SearchForm,
  searchReducer,
} from "../form";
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

  const chooseCabin = (cabin: Cabin) =>
    dispatch({ type: "chooseCabin", cabin });

  // Multi City has no room for the cabin beside a flight.
  const multiCityFields = (
    <>
      <CabinField asPill value={form.cabin} onChoose={chooseCabin} />
      <button
        type="button"
        disabled={rows.length >= MAX_FLIGHTS}
        onClick={() => dispatch({ type: "addFlight" })}
        className="flex h-9 items-center gap-1.5 px-2 text-sm font-medium whitespace-nowrap text-brand-text transition-colors disabled:text-muted"
      >
        <Plus aria-hidden="true" className="size-4" />
        Add flight
      </button>
    </>
  );

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!search) return;
    // Filters and dates picked on earlier results don't belong to this search.
    updateDraft(() => ({ departDate: null, filters: null }));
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
                    cabin={
                      index === 0 && (
                        <CabinField value={form.cabin} onChoose={chooseCabin} />
                      )
                    }
                    onChange={(change) =>
                      dispatch({ type: "changeRow", index, change })
                    }
                    onSwap={() => dispatch({ type: "swap", index })}
                    onRemove={() => dispatch({ type: "removeFlight", index })}
                    onChooseReturn={(date) =>
                      dispatch({ type: "chooseReturnDate", date })
                    }
                  />
                </div>
              </SlidingRow>
            ))}
          </AnimatePresence>

          {/* On a phone these get a line of their own. */}
          <div className="sm:hidden">
            <Reveal
              isShown={isMultiCity}
              shownClass="grid-rows-[1fr]"
              hiddenClass="grid-rows-[0fr]"
            >
              <div className="flex items-center gap-2 pb-2.5">
                {multiCityFields}
              </div>
            </Reveal>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <TravellersField
              value={form.group}
              onChange={(group) => dispatch({ type: "changeGroup", group })}
            />
            <BagsField
              value={form.checkedBags}
              onChange={(checkedBags) =>
                dispatch({ type: "changeBags", checkedBags })
              }
            />
            <div className="max-sm:hidden">
              <Reveal
                isShown={isMultiCity}
                shownClass="grid-cols-[1fr]"
                hiddenClass="grid-cols-[0fr]"
              >
                <div className="flex items-center gap-2">{multiCityFields}</div>
              </Reveal>
            </div>
            <button
              type="submit"
              disabled={!search}
              className="ml-auto flex h-9 items-center justify-center gap-2 rounded-full bg-brand px-3.5 text-sm font-medium text-white transition-colors disabled:bg-panel disabled:text-seat-taken max-sm:h-11 max-sm:w-full"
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
                  dispatch({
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
        {/* Turn this into a link when the trip planner exists. */}
        <span className="flex h-9 items-center gap-1.5 rounded-full bg-brand-soft px-3 text-brand">
          <Sparkles aria-hidden="true" className="size-4" />
          Plan the whole trip with AI
        </span>
      </div>
    </>
  );
}

/** Starts with the search in the address, if there is one. */
export function SearchBoxFromAddress() {
  const text = useSearchParams().get("q") ?? "";
  const search = readSearch(text);
  return <SearchBox key={text} start={search ? formFor(search) : undefined} />;
}
