"use client";

import { MapPin, Plus, Send, Sparkles, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, useReducer } from "react";
import { useBookingDraft } from "@/features/booking/draft-provider";
import { AIRPORTS } from "@/features/flights/places";
import {
  MAX_FLIGHTS,
  readSearch,
  resultsHref,
} from "@/features/flights/search";
import type { AirportCode, TripType } from "@/features/flights/types";
import {
  EMPTY_FORM,
  formFor,
  readForm,
  rowsInUse,
  type SearchForm,
  searchReducer,
} from "../form";
import { CabinField } from "./cabin-field";
import { DateField } from "./date-field";
import { fieldPill } from "./field";
import { BagsField, TravellersField } from "./group-fields";
import { RouteField } from "./route-field";

const TRIPS: { trip: TripType; name: string }[] = [
  { trip: "one-way", name: "One Way" },
  { trip: "return", name: "Return Trip" },
  { trip: "multi-city", name: "Multi City" },
];

const HOME_AIRPORT: AirportCode = "LOS";
const POPULAR: AirportCode[] = ["LHR", "ACC", "DXB", "NBO"];

/** Column widths on a wide screen, where the fields share one line. */
const COLUMNS: Record<TripType, string> = {
  "one-way": "sm:grid-cols-2 lg:grid-cols-[399fr_252fr_252fr]",
  return: "sm:grid-cols-2 lg:grid-cols-[360fr_180fr_180fr_172fr]",
  "multi-city": "sm:grid-cols-[1fr_240px] lg:grid-cols-[1fr_300px]",
};

export function SearchBox({ start = EMPTY_FORM }: { start?: SearchForm }) {
  const router = useRouter();
  const { updateDraft } = useBookingDraft();
  const [form, dispatch] = useReducer(searchReducer, start);
  const { trip } = form;
  const rows = rowsInUse(form);
  const search = readForm(form);
  const isMultiCity = trip === "multi-city";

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
        <div
          role="group"
          aria-label="Kind of trip"
          className="flex items-end gap-1.5 text-sm font-medium"
        >
          {TRIPS.map((option) => {
            const isChosen = option.trip === trip;
            return (
              <button
                key={option.trip}
                type="button"
                aria-pressed={isChosen}
                onClick={() =>
                  dispatch({ type: "chooseTrip", trip: option.trip })
                }
                className={`rounded-t-xl px-4 transition-colors ${
                  isChosen
                    ? "h-9 bg-brand-faint text-ink"
                    : "h-8 bg-[#d2e7fd] text-body hover:text-ink"
                }`}
              >
                {option.name}
              </button>
            );
          })}
        </div>

        <div className="rounded-3xl rounded-tl-none border-[6px] border-brand-faint bg-white p-2.5">
          <div className="flex flex-col gap-2.5">
            {rows.map((row, index) => (
              <div
                key={index}
                role={isMultiCity ? "group" : undefined}
                aria-label={isMultiCity ? `Flight ${index + 1}` : undefined}
                className={`grid gap-2.5 ${COLUMNS[trip]}`}
              >
                <RouteField
                  row={row}
                  className={isMultiCity ? "" : "sm:max-lg:col-span-2"}
                  onChange={(change) =>
                    dispatch({ type: "changeRow", index, change })
                  }
                  onSwap={() => dispatch({ type: "swap", index })}
                />
                <div className="flex min-w-0 items-center gap-2">
                  <DateField
                    label="Departure"
                    placeholder={
                      trip === "return" ? "Choose date" : "Choose travel date"
                    }
                    className="min-w-0 flex-1"
                    value={row.date}
                    marked={trip === "return" ? form.returnDate : undefined}
                    earliest={
                      rows.slice(0, index).findLast(({ date }) => date !== null)
                        ?.date
                    }
                    onChoose={(date) =>
                      dispatch({ type: "changeRow", index, change: { date } })
                    }
                  />
                  {isMultiCity && rows.length > 2 && (
                    <button
                      type="button"
                      aria-label={`Remove flight ${index + 1}`}
                      onClick={() => dispatch({ type: "removeFlight", index })}
                      className="flex size-9 shrink-0 items-center justify-center rounded-full bg-canvas text-body transition-colors hover:bg-danger-soft hover:text-danger-text"
                    >
                      <X aria-hidden="true" className="size-4" />
                    </button>
                  )}
                </div>
                {trip === "return" && (
                  <DateField
                    label="Return"
                    placeholder="Choose date"
                    value={form.returnDate}
                    marked={row.date}
                    earliest={row.date}
                    onChoose={(date) =>
                      dispatch({ type: "chooseReturnDate", date })
                    }
                  />
                )}
                {!isMultiCity && (
                  <CabinField
                    value={form.cabin}
                    className={trip === "return" ? "sm:max-lg:col-span-2" : ""}
                    onChoose={(cabin) =>
                      dispatch({ type: "chooseCabin", cabin })
                    }
                  />
                )}
              </div>
            ))}
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-2">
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
            {isMultiCity && (
              <>
                <CabinField
                  asPill
                  value={form.cabin}
                  onChoose={(cabin) => dispatch({ type: "chooseCabin", cabin })}
                />
                {rows.length < MAX_FLIGHTS && (
                  <button
                    type="button"
                    onClick={() => dispatch({ type: "addFlight" })}
                    className="flex h-9 items-center gap-1.5 px-2 text-sm font-medium text-brand-text"
                  >
                    <Plus aria-hidden="true" className="size-4" />
                    Add flight
                  </button>
                )}
              </>
            )}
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
          className="font-normal max-sm:w-full max-sm:text-center"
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
