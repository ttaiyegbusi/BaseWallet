import {
  CalendarDays,
  Check,
  Heart,
  type LucideIcon,
  MapPin,
  PlaneTakeoff,
  Sparkles,
  UsersRound,
} from "lucide-react";
import type { CSSProperties } from "react";
import { AIRPORTS } from "@/features/flights/places";
import type { AirportCode } from "@/features/flights/types";
import { canPlan, knownTopics } from "../chat";
import {
  describeDays,
  describeGroup,
  describeLikes,
  describeWhen,
} from "../describe";
import type { Topic, TripBrief } from "../types";

const placeName = (code: AirportCode): string =>
  `${AIRPORTS[code].city}, ${AIRPORTS[code].country}`;

interface Item {
  topic: Topic;
  name: string;
  Icon: LucideIcon;
  /** Shown until it is known. */
  hint: string;
  value: string | null;
}

function checklist({ to, from, group, when, days, likes }: TripBrief): Item[] {
  const length = days && describeDays(days);
  return [
    {
      topic: "to",
      name: "Where to",
      Icon: MapPin,
      hint: "I can suggest somewhere if you're not sure",
      value: to && placeName(to),
    },
    {
      topic: "from",
      name: "Where from",
      Icon: PlaneTakeoff,
      hint: "I'll ask where you're flying from",
      value: from && placeName(from),
    },
    {
      topic: "who",
      name: "Who's coming",
      Icon: UsersRound,
      hint: "I'll ask how many of you there are",
      value: group && describeGroup(group),
    },
    {
      topic: "when",
      name: "When you'd go",
      Icon: CalendarDays,
      hint: length
        ? `${length}. I'll ask for a month or a date`
        : "I'll ask for a month or a date",
      value: when && [describeWhen(when), length].filter(Boolean).join(" · "),
    },
    {
      topic: "likes",
      name: "What you enjoy",
      Icon: Heart,
      hint: "I'll ask what would make the trip yours",
      value: likes && describeLikes(likes),
    },
  ];
}

const RADIUS = 25;
const LENGTH = 2 * Math.PI * RADIUS;

function Ring({ done, total }: { done: number; total: number }) {
  return (
    <span className="relative flex size-14 shrink-0 items-center justify-center text-sm font-medium">
      <svg
        aria-hidden="true"
        viewBox="0 0 56 56"
        className="absolute inset-0 -rotate-90 fill-none stroke-[4]"
      >
        <circle cx="28" cy="28" r={RADIUS} className="stroke-brand-soft" />
        <circle
          cx="28"
          cy="28"
          r={RADIUS}
          strokeDasharray={LENGTH}
          strokeDashoffset={LENGTH * (1 - done / total)}
          strokeLinecap="round"
          className={`stroke-brand transition-all duration-450 ease-glide ${done === 0 ? "opacity-0" : ""}`}
        />
      </svg>
      <span aria-hidden="true">
        {done}
        <span className="text-muted">/{total}</span>
      </span>
    </span>
  );
}

interface TripChecklistProps {
  brief: TripBrief;
  isThinking: boolean;
  onPlan: () => void;
}

/** What the planner knows so far, filled in while the user chats. */
export function TripChecklist({
  brief,
  isThinking,
  onPlan,
}: TripChecklistProps) {
  const items = checklist(brief);
  const done = knownTopics(brief).length;
  return (
    <section
      aria-labelledby="checklist"
      className="m-auto w-full max-w-[520px] rounded-3xl bg-white p-5 text-sm sm:p-7"
    >
      <div className="flex items-center gap-4">
        <Ring done={done} total={items.length} />
        <div>
          <h1
            id="checklist"
            className="font-heading text-2xl font-extrabold tracking-[-0.02em] text-title"
          >
            Your trip is taking shape
          </h1>
          <p role="status" className="mt-0.5 text-body">
            {done} of {items.length} filled in
          </p>
        </div>
      </div>

      <ol className="mt-6">
        {items.map(({ topic, name, Icon, hint, value }, index) => (
          <li
            key={topic}
            style={{ "--line": index } as CSSProperties}
            className="trip-line relative flex gap-3.5 pb-5 before:absolute before:top-7 before:bottom-1 before:left-[13px] before:w-px before:bg-line last:pb-0 last:before:hidden"
          >
            <span
              className={`flex size-[27px] shrink-0 items-center justify-center rounded-full transition-colors duration-300 ${
                value
                  ? "bg-brand text-white"
                  : "border border-dashed border-line-strong text-muted"
              }`}
            >
              {value ? (
                <Check aria-hidden="true" className="size-4" />
              ) : (
                <Icon aria-hidden="true" className="size-3.5" />
              )}
            </span>
            <div className="min-w-0">
              <h2 className="text-xs leading-4 text-body">{name}</h2>
              <p
                className={`mt-1 leading-5 ${value ? "font-medium text-ink" : "text-muted"}`}
              >
                {value ?? hint}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-6 border-t border-line pt-5">
        <button
          type="button"
          disabled={!canPlan(brief) || isThinking}
          onClick={onPlan}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-brand font-medium text-white transition-colors disabled:bg-panel disabled:text-muted"
        >
          <Sparkles aria-hidden="true" className="size-4" />
          Generate my trip
        </button>
        <p className="mt-3 text-center text-[13px] text-body">
          {canPlan(brief)
            ? "I'll choose anything you haven't told me. Or keep chatting, and I'll start when the list is full."
            : "Tell me where to and where from, and I can start."}
        </p>
      </div>
    </section>
  );
}
