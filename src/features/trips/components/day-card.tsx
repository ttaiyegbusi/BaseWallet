import {
  Landmark,
  type LucideIcon,
  Mountain,
  RefreshCw,
  ShoppingBag,
  Utensils,
  Waves,
} from "lucide-react";
import { Panel, panelCard } from "@/components/panel";
import { formatDate } from "@/features/flights/time";
import type { PlannedActivity, PlannedDay } from "../plan";
import type { Like, Slot } from "../types";

const ICONS: Record<Like, LucideIcon> = {
  culture: Landmark,
  food: Utensils,
  nature: Mountain,
  shopping: ShoppingBag,
  relaxing: Waves,
};
const SLOT_LABELS: Record<Slot, string> = {
  morning: "Morning",
  afternoon: "Afternoon",
  evening: "Evening",
};

interface DayCardProps {
  day: PlannedDay;
  isFirst: boolean;
  onSwap: (item: PlannedActivity) => void;
}

/** What to do on one day. */
export function DayCard({ day, isFirst, onSwap }: DayCardProps) {
  return (
    <Panel title={`Day ${day.number}`} note={formatDate(day.date)}>
      <div className={`${panelCard} px-3`}>
        {day.items.length === 0 && (
          <p className="py-4 text-body">
            {isFirst
              ? "You land late, so rest and start fresh tomorrow."
              : "You fly home early, so this is a travel day."}
          </p>
        )}
        <ul className="divide-y divide-line">
          {day.items.map((item) => {
            const { key, slot, activity, next } = item;
            const Icon = ICONS[activity.like];
            return (
              <li key={key} className="flex items-start gap-3 py-3.5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                  <Icon aria-hidden="true" className="size-[18px]" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs leading-4 text-muted">
                    {SLOT_LABELS[slot]}
                  </p>
                  <h3 className="mt-0.5 font-medium">{activity.name}</h3>
                  <p className="mt-1 text-[13px] leading-5 text-body">
                    {activity.note}
                  </p>
                </div>
                {next && (
                  <button
                    type="button"
                    onClick={() => onSwap(item)}
                    className="flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-canvas px-2.5 text-[13px] font-medium text-body transition-colors hover:bg-panel"
                  >
                    <RefreshCw aria-hidden="true" className="size-3.5" />
                    Swap
                    <span className="sr-only"> {activity.name}</span>
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </Panel>
  );
}
