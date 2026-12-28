import { X } from "lucide-react";
import type { ReactNode } from "react";
import type { TripType } from "@/features/flights/types";
import type { FieldId, FlightRow, MenuFor } from "../form";
import { DateField } from "./date-field";
import { glideClass, Reveal } from "./reveal";
import { RouteField } from "./route-field";

/**
 * Shares of the line on a wide screen. They are the widths in the design, and
 * changing them makes the fields slide.
 */
const ROUTE: Record<TripType, string> = {
  "one-way": "lg:grow-[399]",
  return: "lg:grow-[360]",
  "multi-city": "lg:grow-[607]",
};
const OTHERS: Record<TripType, string> = {
  "one-way": "lg:grow-[514]",
  return: "lg:grow-[553]",
  "multi-city": "lg:grow-[306]",
};
const DATES: Record<TripType, string> = {
  "one-way": "sm:grow-[252]",
  return: "sm:grow-[371]",
  "multi-city": "sm:grow-[306]",
};

interface FlightFieldsProps {
  trip: TripType;
  row: FlightRow;
  /** Position in the trip, from 1. */
  number: number;
  /** The last date chosen for a flight before this one. */
  earliest?: string | null;
  returnDate?: string | null;
  canRemove: boolean;
  /** Only the first flight has it. */
  cabin?: ReactNode;
  menuFor: MenuFor;
  onChange: (field: FieldId, change: Partial<FlightRow>) => void;
  onSwap: () => void;
  onRemove: () => void;
  onChooseReturn: (date: string) => void;
}

/** One flight. The first also has the fields of a one way or return trip. */
export function FlightFields({
  trip,
  row,
  number,
  earliest,
  returnDate = null,
  canRemove,
  cabin,
  menuFor,
  onChange,
  onSwap,
  onRemove,
  onChooseReturn,
}: FlightFieldsProps) {
  const isMultiCity = trip === "multi-city";
  const isReturn = trip === "return";
  const isFirst = number === 1;

  return (
    <div
      role={isMultiCity ? "group" : undefined}
      aria-label={isMultiCity ? `Flight ${number}` : undefined}
      className="flex flex-col gap-2.5 lg:flex-row"
    >
      <RouteField
        row={row}
        menuFor={menuFor}
        className={`min-w-0 lg:basis-0 ${glideClass} ${ROUTE[trip]}`}
        onChange={onChange}
        onSwap={onSwap}
      />
      <div
        className={`flex min-w-0 flex-col sm:flex-row lg:basis-0 ${glideClass} ${OTHERS[trip]}`}
      >
        <div
          className={`flex min-w-0 items-center sm:basis-0 ${glideClass} ${DATES[trip]}`}
        >
          <DateField
            label="Departure"
            menu={menuFor(`date-${row.id}`)}
            isNarrow={isReturn}
            className="min-w-0 grow basis-0"
            value={row.date}
            marked={isReturn ? returnDate : undefined}
            earliest={earliest}
            onChoose={(date) => onChange(`date-${row.id}`, { date })}
          />
          {isFirst && (
            <Reveal
              isShown={isReturn}
              shownClass="ml-2.5 grow basis-0"
              hiddenClass="ml-0 grow-0 basis-0"
            >
              <DateField
                label="Return"
                menu={menuFor("return")}
                align="right"
                isNarrow
                value={returnDate}
                marked={row.date}
                earliest={row.date}
                onChoose={onChooseReturn}
              />
            </Reveal>
          )}
          <Reveal
            isShown={canRemove}
            shownClass="ml-2 w-9"
            hiddenClass="ml-0 w-0"
          >
            <button
              type="button"
              aria-label={`Remove flight ${number}`}
              onClick={onRemove}
              className="flex size-9 items-center justify-center rounded-full bg-canvas text-body transition-colors hover:bg-danger-soft hover:text-danger-text"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </Reveal>
        </div>
        {cabin && (
          // Below the dates on a phone, and beside them on wider screens.
          <Reveal
            isShown={!isMultiCity}
            shownClass={`mt-2.5 grid-rows-[1fr] sm:mt-0 sm:ml-2.5 sm:basis-0 ${isReturn ? "sm:grow-[172]" : "sm:grow-[252]"}`}
            hiddenClass="mt-0 grid-rows-[0fr] sm:ml-0 sm:grow-0 sm:basis-0"
          >
            {cabin}
          </Reveal>
        )}
      </div>
    </div>
  );
}
