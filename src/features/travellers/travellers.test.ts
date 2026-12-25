import { describe, expect, it } from "vitest";
import { ageOn, formatBirthDateInput, toIsoDate } from "./birth-date";
import { emptyContact, sampleTravellers } from "./data/sample-travellers";
import { groupSummary, toPassenger } from "./format";
import type { Contact, Traveller } from "./types";
import { validateTravellers } from "./validate";

const DEPART = "2026-11-13";
const RETURN = "2026-11-15";
const contact: Contact = {
  ...emptyContact,
  email: "chinedu@example.com",
  phone: { country: "NG", number: "+234 803 521 9230" },
};
const check = (travellers: Traveller[], by = contact) =>
  validateTravellers(by, travellers, DEPART, RETURN);
const change = (index: number, fields: Partial<Traveller>) =>
  sampleTravellers.map((traveller, i) =>
    i === index ? { ...traveller, ...fields } : traveller,
  );

describe("the sample group", () => {
  it("is 3 adults, 2 children and 1 infant", () => {
    expect(groupSummary(sampleTravellers)).toBe(
      "3 Adults, 2 Children, 1 Infant",
    );
  });

  it("only needs contact details", () => {
    expect(check(sampleTravellers)).toEqual({});
    expect(Object.keys(check(sampleTravellers, emptyContact))).toEqual([
      "contact.email",
      "contact.phone",
    ]);
  });
});

describe("checking travellers", () => {
  it("names each empty field", () => {
    const empty = { fullName: "", title: "", nationality: "", gender: "" };
    expect(Object.keys(check(change(1, { ...empty, birthDate: "" })))).toEqual([
      "p2.fullName",
      "p2.title",
      "p2.nationality",
      "p2.gender",
      "p2.birthDate",
    ]);
  });

  it("checks the age against the type of ticket", () => {
    expect(check(change(0, { birthDate: "01-01-2018" }))).toHaveProperty([
      "p1.birthDate",
    ]);
    expect(check(change(5, { birthDate: "01-01-2020" }))).toHaveProperty([
      "p6.birthDate",
    ]);
  });

  it("does not let an infant turn 2 before flying home", () => {
    expect(check(change(5, { birthDate: "14-11-2024" }))).toHaveProperty([
      "p6.birthDate",
    ]);
    expect(check(change(5, { birthDate: "16-11-2024" }))).toEqual({});
  });

  it("only checks optional fields once they are filled in", () => {
    expect(check(change(0, { email: "nope" }))).toHaveProperty(["p1.email"]);
  });
});

describe("dates of birth", () => {
  it("adds the dashes while typing", () => {
    expect(formatBirthDateInput("140")).toBe("14-0");
    expect(formatBirthDateInput("14031984")).toBe("14-03-1984");
  });

  it("rejects days that do not exist", () => {
    expect(toIsoDate("31-02-2020")).toBeNull();
    expect(toIsoDate("29-02-2020")).toBe("2020-02-29");
  });

  it("counts whole years", () => {
    expect(ageOn("2020-11-14", DEPART)).toBe(5);
    expect(ageOn("2020-11-13", DEPART)).toBe(6);
  });
});

describe("on the seat page", () => {
  it("uses the typed name, and shows a child's age", () => {
    expect(toPassenger(sampleTravellers[3], 3, DEPART)).toMatchObject({
      firstName: "Ada",
      initials: "AH",
      age: 9,
    });
  });

  it("falls back to a number without a name", () => {
    const [unnamed] = change(0, { fullName: "" });
    expect(toPassenger(unnamed, 0, DEPART).fullName).toBe("Passenger 1");
  });
});
