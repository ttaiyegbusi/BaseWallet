import { describe, expect, it } from "vitest";
import { findAirports } from "./find-airports";
import {
  EMPTY_FORM,
  formFor,
  type FlightRow,
  nextField,
  readForm,
  type SearchAction,
  type SearchForm,
  searchReducer,
} from "./form";

const change = (index: number, fields: Partial<FlightRow>): SearchAction => ({
  type: "changeRow",
  index,
  change: fields,
});
const run = (actions: SearchAction[], start: SearchForm = EMPTY_FORM) =>
  actions.reduce(searchReducer, start);

const route = change(0, { from: "LOS", to: "LHR" });
const depart = change(0, { date: "2027-01-12" });
const economy: SearchAction = { type: "chooseCabin", cabin: "economy" };
const goReturn: SearchAction = { type: "chooseTrip", trip: "return" };
const goMulti: SearchAction = { type: "chooseTrip", trip: "multi-city" };
const comeBack = (date: string): SearchAction => ({
  type: "chooseReturnDate",
  date,
});

describe("the next field to fill in", () => {
  it("goes through one flight in order, whichever end comes first", () => {
    expect(nextField(run([change(0, { to: "LHR" })]), "to-1")).toBe("from-1");
    expect(nextField(run([change(0, { from: "LOS" })]), "from-1")).toBe("to-1");
    expect(nextField(run([route]), "from-1")).toBe("date-1");
    expect(nextField(run([route, depart]), "date-1")).toBe("cabin");
    expect(nextField(run([depart]), "date-1")).toBe("from-1");
  });

  it("asks for the way back before the cabin", () => {
    const form = run([goReturn, route, depart]);
    expect(nextField(form, "date-1")).toBe("return");
    expect(nextField(run([comeBack("2027-01-19")], form), "return")).toBe(
      "cabin",
    );
  });

  it("finishes each flight of a multi city trip in turn", () => {
    const form = run([goMulti, route, depart]);
    // The second flight already leaves from London.
    expect(nextField(form, "date-1")).toBe("to-2");
    const second = run([change(1, { to: "ACC" })], form);
    expect(nextField(second, "to-2")).toBe("date-2");
  });

  it("comes back for a field that was skipped", () => {
    expect(nextField(run([route, economy]), "cabin")).toBe("date-1");
  });

  it("stops when everything is filled in", () => {
    expect(nextField(run([route, depart, economy]), "to-1")).toBeNull();
  });
});

describe("finishing the form", () => {
  it("needs a route, a date and a cabin", () => {
    expect(readForm(run([route, depart]))).toBeNull();
    expect(readForm(run([route, economy]))).toBeNull();
    expect(readForm(run([depart, economy]))).toBeNull();
    expect(readForm(run([route, depart, economy]))).toEqual({
      flights: [{ from: "LOS", to: "LHR", date: "2027-01-12" }],
      cabin: "economy",
      group: { adult: 1, child: 0, infant: 0 },
      checkedBags: 0,
    });
  });

  it("adds the way back to a return trip", () => {
    const form = run([goReturn, route, depart, economy]);
    expect(readForm(form)).toBeNull();
    expect(readForm(run([comeBack("2027-01-19")], form))?.flights[1]).toEqual({
      from: "LHR",
      to: "LOS",
      date: "2027-01-19",
    });
  });

  it("opens an earlier search as it was", () => {
    const form = run([
      goReturn,
      route,
      depart,
      economy,
      comeBack("2027-01-19"),
    ]);
    const search = readForm(form)!;
    expect(readForm(formFor(search))).toEqual(search);
  });
});

describe("dates", () => {
  it("empties a return date that is now too early", () => {
    const form = run([goReturn, depart, comeBack("2027-01-19")]);
    expect(run([change(0, { date: "2027-01-15" })], form).returnDate).toBe(
      "2027-01-19",
    );
    expect(
      run([change(0, { date: "2027-01-20" })], form).returnDate,
    ).toBeNull();
  });
});

describe("multi city", () => {
  it("starts each flight where the last one lands", () => {
    const form = run([route, goMulti, { type: "addFlight" }]);
    expect(form.rows.map(({ from }) => from)).toEqual(["LOS", "LHR", null]);
    expect(run([change(0, { to: "ACC" })], form).rows[1].from).toBe("ACC");
  });

  it("keeps a place the user chose", () => {
    const form = run([route, goMulti, change(1, { from: "MAN" })]);
    expect(run([change(0, { to: "ACC" })], form).rows[1].from).toBe("MAN");
  });

  it("only needs the first flight after going back to one way", () => {
    const form = run([
      route,
      depart,
      economy,
      goMulti,
      { type: "chooseTrip", trip: "one-way" },
    ]);
    expect(readForm(form)?.flights).toHaveLength(1);
  });
});

describe("travellers", () => {
  it("does not allow more infants than adults", () => {
    const group = { adult: 1, child: 0, infant: 2 };
    expect(run([{ type: "changeGroup", group }]).group).toBeNull();
  });
});

describe("finding airports", () => {
  it.each([
    ["lond", "LHR"],
    ["abv", "ABV"],
    ["united arab", "DXB"],
    ["  Kenya ", "NBO"],
  ])("finds %j", (typed, code) => {
    expect(findAirports(typed)[0]).toBe(code);
  });

  it("finds nothing for a place that is not listed", () => {
    expect(findAirports("atlantis")).toEqual([]);
  });

  it("lists every airport before typing", () => {
    expect(findAirports("")[0]).toBe("LOS");
  });
});
