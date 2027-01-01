import { expect, test } from "vitest";
import { readStep, wayBetween } from "./step-path";

const REF = "klm_los-lhr-2027-01-12_economy_1-0-0_0";

test("knows each booking step from its address", () => {
  expect(readStep("/flights")).toEqual({ index: 0 });
  expect(readStep(`/booking/${REF}/details`)).toEqual({
    index: 1,
    reference: REF,
  });
  expect(readStep(`/booking/${REF}/review#seats`)?.index).toBe(4);
  expect(readStep("/flights?q=los-lhr")?.index).toBe(0);
});

test("leaves other pages alone", () => {
  expect(readStep("/")).toBeNull();
  expect(readStep("/bookings/K3RM9A/seats")).toBeNull();
  expect(readStep(`/booking/${REF}/other`)).toBeNull();
});

test("says which way a move goes", () => {
  const way = (from: string, to: string) =>
    wayBetween(readStep(from), readStep(to));
  expect(way("/flights", `/booking/${REF}/details`)).toBe("step-forward");
  expect(way(`/booking/${REF}/seats`, `/booking/${REF}/details`)).toBe(
    "step-back",
  );
  expect(way("/flights", "/flights?q=x")).toBeNull();
  expect(way("/", "/flights")).toBeNull();
});
