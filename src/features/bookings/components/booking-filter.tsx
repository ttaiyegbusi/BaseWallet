import { ListFilter } from "lucide-react";
import { Checkbox } from "@/components/checkbox";
import { Dropdown } from "@/components/dropdown";
import { AIRLINE_NAMES } from "@/features/flights/places";
import { type BookingFilters, NO_BOOKING_FILTERS, STATUSES } from "../bookings";
import type { Booking } from "../types";

interface OptionsProps<T extends string> {
  title: string;
  options: T[];
  selected: T[];
  nameOf: (option: T) => string;
  onChange: (selected: T[]) => void;
}

function Options<T extends string>({
  title,
  options,
  selected,
  nameOf,
  onChange,
}: OptionsProps<T>) {
  return (
    <fieldset className="border-b border-line p-4">
      <legend className="float-left mb-2 font-medium">{title}</legend>
      <div className="clear-both flex flex-col">
        {options.map((option) => (
          <label
            key={option}
            className="flex h-8 cursor-pointer items-center gap-2.5 text-body"
          >
            <Checkbox
              checked={selected.includes(option)}
              onChange={(event) =>
                onChange(
                  event.target.checked
                    ? [...selected, option]
                    : selected.filter((item) => item !== option),
                )
              }
            />
            {nameOf(option)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

interface BookingFilterProps {
  /** The bookings in the open tab. Only their options are offered. */
  bookings: Booking[];
  filters: BookingFilters;
  onChange: (filters: BookingFilters) => void;
}

export function BookingFilter({
  bookings,
  filters,
  onChange,
}: BookingFilterProps) {
  const count = filters.statuses.length + filters.airlines.length;
  return (
    <Dropdown
      trigger={
        <>
          Filter
          {count > 0 && (
            <span className="flex size-5 items-center justify-center rounded-full bg-brand-soft text-xs text-brand-text">
              {count}
              <span className="sr-only"> selected</span>
            </span>
          )}
          <ListFilter aria-hidden="true" className="size-4 text-body" />
        </>
      }
      triggerClassName="flex h-10 items-center gap-2 rounded-full bg-white px-4 font-medium"
      panelClassName="w-[222px]"
    >
      {() => (
        <>
          <Options
            title="Status"
            options={[...new Set(bookings.map((booking) => booking.status))]}
            selected={filters.statuses}
            nameOf={(status) => STATUSES[status].name}
            onChange={(statuses) => onChange({ ...filters, statuses })}
          />
          <Options
            title="Airline"
            options={[...new Set(bookings.map((booking) => booking.airline))]}
            selected={filters.airlines}
            nameOf={(airline) => AIRLINE_NAMES[airline]}
            onChange={(airlines) => onChange({ ...filters, airlines })}
          />
          <button
            type="button"
            disabled={count === 0}
            onClick={() => onChange(NO_BOOKING_FILTERS)}
            className="h-11 w-full font-medium text-brand-text disabled:text-muted"
          >
            Clear filters
          </button>
        </>
      )}
    </Dropdown>
  );
}
