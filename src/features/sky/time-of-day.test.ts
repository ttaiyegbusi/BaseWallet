import { afterEach, describe, expect, it, vi } from "vitest";
import { isSky, SKY_SCRIPT, skyAt } from "./time-of-day";

const at = (hour: number, minute = 0) => new Date(2027, 0, 12, hour, minute);

const TIMES = [
  [at(0), "night"],
  [at(5, 29), "night"],
  [at(5, 30), "sunrise"],
  [at(7, 59), "sunrise"],
  [at(8), "day"],
  [at(16, 59), "day"],
  [at(17), "sunset"],
  [at(19, 29), "sunset"],
  [at(19, 30), "night"],
  [at(23, 59), "night"],
] as const;

function runScript(search: string): string | undefined {
  const dataset: Record<string, string> = {};
  new Function("document", "location", SKY_SCRIPT)(
    { documentElement: { dataset } },
    { search },
  );
  return dataset.sky;
}

describe("the time of day", () => {
  afterEach(() => vi.useRealTimers());

  it.each(TIMES)("at %s the sky is %s", (date, sky) => {
    expect(skyAt(date)).toBe(sky);
    vi.useFakeTimers({ now: date });
    expect(runScript("")).toBe(sky);
  });

  it("can be chosen in the address", () => {
    vi.useFakeTimers({ now: at(12) });
    expect(runScript("?sky=night")).toBe("night");
    expect(runScript("?sky=now")).toBe("day");
  });

  it("knows which names are skies", () => {
    expect(isSky("sunset")).toBe(true);
    expect(isSky("now")).toBe(false);
    expect(isSky(null)).toBe(false);
  });
});
