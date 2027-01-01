import {
  addMinutes,
  formatTime,
  minutesBetween,
} from "@/features/flights/time";
import type { Phase, Progress, TrackedFlight } from "./types";

const MINUTE = 60_000;
export const BOARDING_MINUTES = 45;
/** From the gate to the runway, and back to a gate. */
const TAXI_OUT_MINUTES = 15;
const TAXI_IN_MINUTES = 8;
/** How long it takes to get up to speed, and to slow down. */
const SPEED_UP_MINUTES = 20;
const CLIMB_MINUTES = 24;
const DESCENT_MINUTES = 28;
const CRUISE_FEET = 37_000;
const SHORT_CRUISE_FEET = 25_000;
const SHORT_KM = 800;
const TAKE_OFF_KMH = 260;
/** Airports give a flight its gate about this long before it leaves. */
const GATE_KNOWN_MINUTES = 180;

/** When each thing happens, with any delay. */
function moments({ departsAt, arrivesAt, delayMinutes }: TrackedFlight) {
  const delay = delayMinutes * MINUTE;
  const leavesGate = departsAt + delay;
  const reachesGate = arrivesAt + delay;
  return {
    boards: leavesGate - BOARDING_MINUTES * MINUTE,
    leavesGate,
    takesOff: leavesGate + TAXI_OUT_MINUTES * MINUTE,
    lands: reachesGate - TAXI_IN_MINUTES * MINUTE,
    reachesGate,
  };
}

function phaseAt(flight: TrackedFlight, now: number): Phase {
  const at = moments(flight);
  if (flight.isCancelled) return "cancelled";
  if (now < at.boards) return "scheduled";
  if (now < at.leavesGate) return "boarding";
  if (now < at.takesOff) return "leaving";
  if (now < at.lands) return "flying";
  return now < at.reachesGate ? "landed" : "arrived";
}

/** From 0 to 1, slow at both ends. */
const smooth = (value: number): number => {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
};

/**
 * Worked out from the timetable: the plane speeds up evenly, cruises, and slows
 * down evenly. Real positions can replace this once there is a provider.
 */
export function progressAt(flight: TrackedFlight, now: number): Progress {
  const phase = phaseAt(flight, now);
  const at = moments(flight);
  const until = (moment: number) =>
    Math.max(1, Math.ceil((moment - now) / MINUTE));

  if (phase !== "flying") {
    const isDown = phase === "landed" || phase === "arrived";
    return {
      phase,
      flown: isDown ? 1 : 0,
      kmLeft: isDown ? 0 : flight.km,
      minutesLeft: until(phase === "landed" ? at.reachesGate : at.leavesGate),
      altitudeFeet: 0,
      speedKmh: 0,
    };
  }

  const total = (at.lands - at.takesOff) / MINUTE;
  const gone = (now - at.takesOff) / MINUTE;
  const left = total - gone;
  const ramp = Math.min(SPEED_UP_MINUTES, total * 0.3);
  const cruiseKmh = (flight.km / (total - ramp)) * 60;
  const edge = Math.min(gone, left);
  const rampShare = Math.min(1, edge / ramp);
  // The part flown by the nearest end, as a share of the whole way.
  const fromEnd =
    (edge < ramp ? edge ** 2 / (2 * ramp) : edge - ramp / 2) / (total - ramp);
  const flown = gone <= left ? fromEnd : 1 - fromEnd;
  const climb = Math.min(CLIMB_MINUTES, total * 0.35);
  const descent = Math.min(DESCENT_MINUTES, total * 0.35);
  const top = flight.km < SHORT_KM ? SHORT_CRUISE_FEET : CRUISE_FEET;
  return {
    phase,
    flown,
    kmLeft: flight.km * (1 - flown),
    minutesLeft: until(at.lands),
    altitudeFeet: top * Math.min(smooth(gone / climb), smooth(left / descent)),
    speedKmh: TAKE_OFF_KMH + (cruiseKmh - TAKE_OFF_KMH) * rampShare,
  };
}

/** "2h 14m", or "14 min" */
export function formatWait(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const rest = minutes % 60;
  return `${Math.floor(minutes / 60)}h${rest ? ` ${rest}m` : ""}`;
}

/** Local times with any delay added. */
export function expectedTimes({ leg, delayMinutes }: TrackedFlight) {
  const departs = addMinutes(leg.departs, delayMinutes);
  const arrives = addMinutes(leg.arrives, delayMinutes);
  return {
    departs,
    takesOff: addMinutes(departs, TAXI_OUT_MINUTES),
    lands: addMinutes(arrives, -TAXI_IN_MINUTES),
    arrives,
  };
}

/** Counts nights, as people do: a flight on Monday is 2 days from Saturday. */
function leavesInDays(departs: string, minutesLeft: number): string {
  const today = addMinutes(departs, -minutesLeft).slice(0, 10);
  const minutes = minutesBetween(
    `${today}T00:00`,
    `${departs.slice(0, 10)}T00:00`,
  );
  const days = minutes / (24 * 60);
  return days === 1 ? "Leaves tomorrow" : `Leaves in ${days} days`;
}

/** What someone wants to know first. */
export function headline(
  flight: TrackedFlight,
  { phase, minutesLeft }: Progress,
): string {
  const { departs, arrives } = expectedTimes(flight);
  switch (phase) {
    case "cancelled":
      return "Not flying";
    case "scheduled":
      return minutesLeft < 24 * 60
        ? `Leaves in ${formatWait(minutesLeft)}`
        : leavesInDays(departs, minutesLeft);
    case "boarding":
      return "Boarding now";
    case "leaving":
      return "About to take off";
    case "flying":
      return `Lands in ${formatWait(minutesLeft)}`;
    case "landed":
      return "Just landed";
    case "arrived":
      return `Arrived at ${formatTime(arrives)}`;
  }
}

export type Tone = "good" | "warn" | "bad";

export function punctuality({ isCancelled, delayMinutes }: TrackedFlight): {
  name: string;
  tone: Tone;
} {
  if (isCancelled) return { name: "Cancelled", tone: "bad" };
  return delayMinutes > 0
    ? { name: `${formatWait(delayMinutes)} late`, tone: "warn" }
    : { name: "On time", tone: "good" };
}

/** Gates and the bag belt, or null while the airport hasn't said yet. */
export function announced(
  flight: TrackedFlight,
  { phase, minutesLeft }: Progress,
) {
  const isDown = phase === "landed" || phase === "arrived";
  const hasGate =
    phase !== "cancelled" &&
    (phase !== "scheduled" || minutesLeft <= GATE_KNOWN_MINUTES);
  return {
    departureGate: hasGate ? flight.departureGate : null,
    arrivalGate: isDown || phase === "flying" ? flight.arrivalGate : null,
    belt: isDown ? flight.belt : null,
  };
}
