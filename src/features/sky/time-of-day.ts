export const SKIES = ["sunrise", "day", "sunset", "night"] as const;
export type Sky = (typeof SKIES)[number];

/** The hour each sky starts at, on the visitor's own clock. */
const STARTS: [hour: number, sky: Sky][] = [
  [0, "night"],
  [5.5, "sunrise"],
  [8, "day"],
  [17, "sunset"],
  [19.5, "night"],
];

export function skyAt(date: Date): Sky {
  const hour = date.getHours() + date.getMinutes() / 60;
  return STARTS.findLast(([start]) => hour >= start)![1];
}

/** `?sky=night` in the address shows that sky. Any other value shows now's. */
export const SKY_PARAM = "sky";

export const isSky = (text: string | null): text is Sky =>
  SKIES.some((sky) => sky === text);

/**
 * Names the sky on <html> before the first paint, so the day never flashes
 * before the night. It does the same as `skyAt`.
 */
export const SKY_SCRIPT = `{const d=new Date(),h=d.getHours()+d.getMinutes()/60,p=new URLSearchParams(location.search).get("${SKY_PARAM}");let s;for(const [a,b] of ${JSON.stringify(STARTS)})if(h>=a)s=b;document.documentElement.dataset.sky=${JSON.stringify(SKIES)}.includes(p)?p:s}`;
