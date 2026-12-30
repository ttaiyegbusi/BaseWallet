import { firstLeg, lastLeg } from "@/features/flights/journey";
import { addDays } from "@/features/flights/time";
import type { Offer } from "@/features/flights/types";
import type { Activity, Guide, Like, Slot, Stay } from "./types";

export interface PlannedActivity {
  /** Names this place in the plan, for swapping what is in it. */
  key: string;
  slot: Slot;
  activity: Activity;
  /** What Swap puts here instead, or null when nothing is left. */
  next: Activity | null;
}

export interface PlannedDay {
  number: number;
  date: string;
  items: PlannedActivity[];
}

export const slotKey = (day: number, slot: Slot): string => `${day}-${slot}`;

/** The latest landing and earliest take-off that leave room for each slot. */
const SLOTS: Record<Slot, { landBy: string; leaveAfter: string }> = {
  morning: { landBy: "08:30", leaveAfter: "14:00" },
  afternoon: { landBy: "13:00", leaveAfter: "19:00" },
  evening: { landBy: "18:30", leaveAfter: "23:30" },
};
export const SLOT_NAMES = Object.keys(SLOTS) as Slot[];

/** When the flight out lands and the flight back leaves, in local time. */
export function timeThere({ journeys }: Offer): { from: string; to: string } {
  return {
    from: lastLeg(journeys[0]).arrives,
    to: firstLeg(journeys[1]).departs,
  };
}

/** The parts of a day that the flights leave free. */
export function freeSlots(offer: Offer, date: string): Slot[] {
  const { from, to } = timeThere(offer);
  return SLOT_NAMES.filter(
    (slot) =>
      from <= `${date}T${SLOTS[slot].landBy}` &&
      to >= `${date}T${SLOTS[slot].leaveAfter}`,
  );
}

export function datesThere(offer: Offer): string[] {
  const { from, to } = timeThere(offer);
  const last = to.slice(0, 10);
  const dates: string[] = [];
  for (let date = from.slice(0, 10); date <= last; date = addDays(date, 1)) {
    dates.push(date);
  }
  return dates;
}

/** Fills each free part of the trip, starting with what the user enjoys. */
export function planDays(
  offer: Offer,
  guide: Guide,
  likes: Like[],
  swaps: Record<string, string>,
): PlannedDay[] {
  const days = datesThere(offer).map((date, index) => ({
    number: index + 1,
    date,
    slots: freeSlots(offer, date),
  }));

  const planned = new Map<string, PlannedActivity>();
  for (const slot of SLOT_NAMES) {
    const isLiked = ({ like }: Activity) => likes.includes(like);
    const ideas = guide.activities[slot].toSorted(
      (a, b) => Number(isLiked(b)) - Number(isLiked(a)),
    );
    const keys = days
      .filter(({ slots }) => slots.includes(slot))
      .map(({ number }) => slotKey(number, slot));
    const chosen = keys.map(
      (key, index) =>
        ideas.find(({ name }) => name === swaps[key]) ??
        ideas[index % ideas.length],
    );
    keys.forEach((key, index) => {
      // The next one in the list that isn't in the plan already.
      const start = ideas.indexOf(chosen[index]);
      const next = [...ideas.slice(start + 1), ...ideas.slice(0, start)].find(
        (idea) => !chosen.includes(idea),
      );
      planned.set(key, {
        key,
        slot,
        activity: chosen[index],
        next: next ?? null,
      });
    });
  }

  return days.map(({ number, date, slots }) => ({
    number,
    date,
    items: slots.map((slot) => planned.get(slotKey(number, slot))!),
  }));
}

/** Landing before this needs a bed for what is left of the night. */
const MORNING = "06:00";

export const landsAtNight = (offer: Offer): boolean =>
  timeThere(offer).from.slice(11, 16) < MORNING;

export const nightsThere = (offer: Offer): number =>
  datesThere(offer).length - 1 + (landsAtNight(offer) ? 1 : 0);

/** Two people to a room. */
export const roomsFor = (people: number): number => Math.ceil(people / 2);

export const stayTotal = (stay: Stay, nights: number, rooms: number): number =>
  stay.perNight * nights * rooms;
