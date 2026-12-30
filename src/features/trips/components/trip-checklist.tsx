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
import { type CSSProperties, useCallback, useState } from "react";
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
import { ChecklistRing } from "./checklist-ring";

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

interface TripChecklistProps {
  brief: TripBrief;
  isThinking: boolean;
  /** The plan opens as soon as the circle has closed. */
  isPlanned: boolean;
  onPlan: () => void;
  /** Everything is filled in, and the circle has closed. */
  onFull: () => void;
}

/** What the planner knows so far, filled in while the user chats. */
export function TripChecklist({
  brief,
  isThinking,
  isPlanned,
  onPlan,
  onFull,
}: TripChecklistProps) {
  const known = knownTopics(brief);
  // An item is ticked when the light in the circle reaches its step.
  const [ticked, setTicked] = useState(known);
  const count = ticked.length;
  const items = checklist(brief).map((item) => ({
    ...item,
    value: ticked.includes(item.topic) ? item.value : null,
  }));
  const isFull = count === items.length;
  const knownKey = known.join();
  const tick = useCallback(
    (reached: number) =>
      setTicked((before) => {
        const now = knownKey.split(",").filter(Boolean) as Topic[];
        const kept = before.filter((topic) => now.includes(topic));
        const added = now.filter((topic) => !before.includes(topic));
        return [...kept, ...added].slice(0, reached);
      }),
    [knownKey],
  );
  return (
    <section
      aria-labelledby="checklist"
      className="m-auto w-full max-w-[520px] rounded-3xl bg-white p-5 text-sm sm:p-7"
    >
      <div className="flex items-center gap-4">
        <ChecklistRing
          done={known.length}
          total={items.length}
          count={count}
          onCount={tick}
          onFull={onFull}
        />
        <div>
          <h1
            id="checklist"
            className="font-heading text-2xl font-extrabold tracking-[-0.02em] text-title"
          >
            <span
              key={String(isFull)}
              className="block transition duration-500 ease-glide starting:translate-y-1.5 starting:opacity-0"
            >
              {isFull
                ? "Your trip is ready to plan"
                : "Your trip is taking shape"}
            </span>
          </h1>
          <p role="status" className="mt-0.5 text-body">
            {count} of {items.length} filled in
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
                <Check
                  aria-hidden="true"
                  className="size-4 transition duration-500 ease-glide starting:scale-50 starting:opacity-0 starting:blur-xs"
                />
              ) : (
                <Icon aria-hidden="true" className="size-3.5" />
              )}
            </span>
            <div className="min-w-0">
              <h2 className="text-xs leading-4 text-body">{name}</h2>
              <p
                key={String(value !== null)}
                className={`mt-1 leading-5 transition duration-450 ease-glide starting:translate-y-1 starting:opacity-0 ${value ? "font-medium text-ink" : "text-muted"}`}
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
          aria-busy={isPlanned}
          disabled={!canPlan(brief) || isThinking || isPlanned}
          onClick={onPlan}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-brand font-medium text-white transition-colors disabled:not-aria-busy:bg-panel disabled:not-aria-busy:text-muted"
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
