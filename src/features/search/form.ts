import type { DropdownControl } from "@/components/dropdown";
import {
  isAllowedGroup,
  MAX_FLIGHTS,
  tripType,
} from "@/features/flights/search";
import { isEarlier } from "@/features/flights/time";
import type {
  AirportCode,
  Cabin,
  FlightSearch,
  GroupSize,
  TripType,
} from "@/features/flights/types";

/** One flight in the form. Null is a field not filled in yet. */
export interface FlightRow {
  /** Tells rows apart when one is added or removed. */
  id: number;
  from: AirportCode | null;
  to: AirportCode | null;
  /** A day, or a whole month such as "2027-01" for its cheapest day. */
  date: string | null;
}

export interface SearchForm {
  trip: TripType;
  /** One Way and Return Trip only use the first. */
  rows: FlightRow[];
  returnDate: string | null;
  cabin: Cabin | null;
  /** Null until changed. It counts as one adult. */
  group: GroupSize | null;
  /** Null until changed. It counts as none. */
  checkedBags: number | null;
}

export type SearchAction =
  | { type: "chooseTrip"; trip: TripType }
  | { type: "changeRow"; index: number; change: Partial<FlightRow> }
  | { type: "swap"; index: number }
  | { type: "addFlight" }
  | { type: "removeFlight"; index: number }
  | { type: "chooseReturnDate"; date: string }
  | { type: "chooseCabin"; cabin: Cabin }
  | { type: "changeGroup"; group: GroupSize }
  | { type: "changeBags"; checkedBags: number };

const EMPTY_ROW: FlightRow = { id: 1, from: null, to: null, date: null };
export const ONE_ADULT: GroupSize = { adult: 1, child: 0, infant: 0 };

export const EMPTY_FORM: SearchForm = {
  trip: "one-way",
  rows: [EMPTY_ROW],
  returnDate: null,
  cabin: null,
  group: null,
  checkedBags: null,
};

/** The form with an earlier search filled in. */
export function formFor(search: FlightSearch): SearchForm {
  const trip = tripType(search);
  const rows = search.flights.map((flight, index) => ({
    id: index + 1,
    ...flight,
  }));
  return {
    trip,
    rows: trip === "return" ? rows.slice(0, 1) : rows,
    returnDate: trip === "return" ? search.flights[1].date : null,
    cabin: search.cabin,
    group: search.group,
    checkedBags: search.checkedBags,
  };
}

/** A new flight leaves from where the one before it lands. */
const nextRow = (rows: FlightRow[]): FlightRow => ({
  ...EMPTY_ROW,
  id: Math.max(...rows.map(({ id }) => id)) + 1,
  from: rows[rows.length - 1].to,
});

/** Empties dates that are now before the flight in front of them. */
function withDatesInOrder(form: SearchForm): SearchForm {
  let latest = "";
  const rows = form.rows.map((row) => {
    if (row.date && isEarlier(row.date, latest)) return { ...row, date: null };
    latest = row.date ?? latest;
    return row;
  });
  const departs = rows[0].date;
  const { returnDate } = form;
  const isTooEarly = departs && returnDate && isEarlier(returnDate, departs);
  return { ...form, rows, returnDate: isTooEarly ? null : returnDate };
}

function changeRow(
  form: SearchForm,
  index: number,
  change: Partial<FlightRow>,
): SearchForm {
  const before = form.rows[index];
  const rows = form.rows.with(index, { ...before, ...change });
  // The next flight follows, unless the user chose another place for it.
  const next = rows[index + 1];
  if (change.to && next && (!next.from || next.from === before.to)) {
    rows[index + 1] = {
      ...next,
      from: change.to,
      to: next.to === change.to ? null : next.to,
    };
  }
  return withDatesInOrder({ ...form, rows });
}

export function searchReducer(
  form: SearchForm,
  action: SearchAction,
): SearchForm {
  const { rows } = form;
  switch (action.type) {
    case "chooseTrip": {
      const needsRow = action.trip === "multi-city" && rows.length === 1;
      return {
        ...form,
        trip: action.trip,
        rows: needsRow ? [...rows, nextRow(rows)] : rows,
      };
    }
    case "changeRow":
      return changeRow(form, action.index, action.change);
    case "swap": {
      const row = rows[action.index];
      return {
        ...form,
        rows: rows.with(action.index, { ...row, from: row.to, to: row.from }),
      };
    }
    case "addFlight":
      return rows.length < MAX_FLIGHTS
        ? { ...form, rows: [...rows, nextRow(rows)] }
        : form;
    case "removeFlight":
      return { ...form, rows: rows.toSpliced(action.index, 1) };
    case "chooseReturnDate":
      return { ...form, returnDate: action.date };
    case "chooseCabin":
      return { ...form, cabin: action.cabin };
    case "changeGroup":
      return isAllowedGroup(action.group)
        ? { ...form, group: action.group }
        : form;
    case "changeBags":
      return { ...form, checkedBags: action.checkedBags };
  }
}

/** The rows that count for the kind of trip chosen. */
export const rowsInUse = ({ trip, rows }: SearchForm): FlightRow[] =>
  trip === "multi-city" ? rows : rows.slice(0, 1);

/** A field with a menu. The numbers are the ids of the rows. */
export type FieldId =
  | `${"from" | "to" | "date"}-${number}`
  | "return"
  | "cabin"
  | "travellers"
  | "bags";

export type MenuFor = (field: FieldId) => DropdownControl;

/**
 * The empty field to go to after filling one in, or null when none is left.
 * It finishes the same flight first, then goes on to what comes after it.
 * Travellers and bags don't have to be filled in, so they come last.
 */
export function nextField(form: SearchForm, filled: FieldId): FieldId | null {
  const needed: [FieldId, unknown][][] = rowsInUse(form).map(
    ({ id, from, to, date }) => [
      [`from-${id}`, from],
      [`to-${id}`, to],
      [`date-${id}`, date],
    ],
  );
  if (form.trip === "return") needed.push([["return", form.returnDate]]);
  needed.push([["cabin", form.cabin]]);
  const start = needed.findIndex((group) =>
    group.some(([field]) => field === filled),
  );
  const optional: [FieldId, unknown][] = [
    ["travellers", form.group],
    ["bags", form.checkedBags],
  ];

  const inOrder =
    start === -1
      ? [...optional, ...needed.flat()]
      : [...needed.slice(start), ...needed.slice(0, start), optional].flat();
  return inOrder.find(([, value]) => value === null)?.[0] ?? null;
}

/** The finished search, or null while something still has to be filled in. */
export function readForm(form: SearchForm): FlightSearch | null {
  const { trip, returnDate, cabin, group, checkedBags } = form;
  const flights = rowsInUse(form).flatMap(({ from, to, date }) =>
    from && to && date && from !== to ? [{ from, to, date }] : [],
  );
  if (!cabin || flights.length < rowsInUse(form).length) return null;

  if (trip === "return") {
    if (!returnDate) return null;
    const [{ from, to }] = flights;
    flights.push({ from: to, to: from, date: returnDate });
  }
  return {
    flights,
    cabin,
    group: group ?? ONE_ADULT,
    checkedBags: checkedBags ?? 0,
  };
}
