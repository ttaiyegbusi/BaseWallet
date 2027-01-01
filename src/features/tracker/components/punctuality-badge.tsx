import { punctuality, type Tone } from "../progress";
import type { TrackedFlight } from "../types";

const TONES: Record<Tone, { badge: string; dot: string }> = {
  good: { badge: "bg-done-soft text-done-text", dot: "bg-done" },
  warn: { badge: "bg-warn-soft text-warn-text", dot: "bg-warn" },
  bad: { badge: "bg-danger-soft text-danger-text", dot: "bg-danger" },
};

export function PunctualityBadge({ flight }: { flight: TrackedFlight }) {
  const { name, tone } = punctuality(flight);
  return (
    <span
      className={`flex h-6 w-fit shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[13px] font-medium whitespace-nowrap ${TONES[tone].badge}`}
    >
      <span
        aria-hidden="true"
        className={`size-1.5 rounded-full ${TONES[tone].dot}`}
      />
      {name}
    </span>
  );
}
