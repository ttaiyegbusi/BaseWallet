import { describe, expect, it } from "vitest";
import { getOffer } from "@/features/flights/data/get-offers";
import { getSeatBooking } from "@/features/seats/data/get-seat-booking";
import { buildPassport } from "./passport";

const RETURN =
  "virgin-atlantic_los-lhr-2027-03-12_lhr-los-2027-03-19_economy_1-0-0_1";
const SEVERAL =
  "southwest_los-abv-2027-04-12_abv-cai-2027-04-16_business_1-0-0_2";
const details = {
  nationality: "Nigeria",
  birthDate: "14-03-1984",
  gender: "Male",
};

async function samplePassport(
  reference: string,
  fullName: string,
  given = details,
) {
  const offer = (await getOffer(reference))!;
  const { passengers } = (await getSeatBooking(reference))!;
  return buildPassport(offer, { ...passengers[0], fullName }, given);
}

describe("buildPassport", () => {
  it("splits the name and writes it in the code lines", async () => {
    const passport = await samplePassport(RETURN, "Zoë Ann O'Neil");
    expect([passport.surname, passport.givenNames]).toEqual([
      "O'Neil",
      "Zoë Ann",
    ]);
    expect(passport.codeLines[0]).toMatch(/^P<O<NEIL<<ZOE<ANN<+$/);
    expect(passport.details[1].value).toBe("14 MAR 1984");
    for (const line of passport.codeLines) expect(line).toHaveLength(36);
  });

  it("works with a single name and with nothing else filled in", async () => {
    const passport = await samplePassport(RETURN, "Ada", {
      nationality: "",
      birthDate: "",
      gender: "",
    });
    expect([passport.surname, passport.givenNames]).toEqual(["", "Ada"]);
    expect(passport.details).toEqual([]);
    expect(passport.codeLines[0]).toMatch(/^P<ADA<+$/);
  });

  it("is stamped for the far end of a return trip", async () => {
    const { stamp } = await samplePassport(RETURN, "Ada Obi");
    expect(stamp).toMatchObject({
      from: "Lagos",
      to: "London",
      date: "12 MAR 2027",
    });
  });

  it("is stamped for the last stop of other trips", async () => {
    const { stamp } = await samplePassport(SEVERAL, "Ada Obi");
    expect([stamp.from, stamp.to]).toEqual(["Lagos", "Cairo"]);
  });
});
