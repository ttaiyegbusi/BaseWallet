import type { RingLook } from "./ring-light";

/** Moves without overshooting. Can be sent somewhere else at any time. */
class Spring {
  speed = 0;

  /** `seconds` is about how long a move seems to take. */
  constructor(
    public value: number,
    public seconds: number,
  ) {}

  step(target: number, time: number) {
    const pull = (2 * Math.PI) / this.seconds;
    // Exact for any length of frame, so a slow frame never makes it jump.
    const gap = this.value - target;
    const push = this.speed + pull * gap;
    const fade = Math.exp(-pull * time);
    this.value = target + (gap + push * time) * fade;
    this.speed = (this.speed - pull * push * time) * fade;
  }
}

/** Time for the slow glimmer to go along the line once. */
const DRIFT_SECONDS = 5.5;
/** The light closes the circle and runs on this far, in turns. */
const RUN_ON = 1.1;
const STEP_SECONDS = 0.85;
/** The last move is longer, because it goes around once more. */
const LAST_SECONDS = 1.7;

/** Everything that moves in the circle. */
export class RingMotion {
  private aim: Spring;
  /** The light. The line ends there too, until the circle is full. */
  private light: Spring;
  /** Follows later than the light, so its brightness stretches and settles. */
  private follower: Spring;
  private spread = new Spring(0, 1.6);
  private time = 0;

  constructor(start: number) {
    this.aim = new Spring(start, 0.35);
    this.light = new Spring(start, STEP_SECONDS);
    this.follower = new Spring(start, 1.7);
    this.jump(start);
  }

  /** Goes there at once. */
  jump(target: number) {
    const isFull = target === 1;
    for (const spring of [this.aim, this.light, this.follower]) {
      spring.value = isFull ? 1 + RUN_ON : target;
      spring.speed = 0;
    }
    this.spread.value = isFull ? 1 : 0;
    this.spread.speed = 0;
  }

  /** How much of the circle is filled, from 0 to 1. */
  get position(): number {
    return Math.min(1, Math.max(0, this.light.value));
  }

  step(target: number, time: number) {
    this.time += time;
    const isLast = target === 1;
    this.light.seconds = isLast ? LAST_SECONDS : STEP_SECONDS;
    // Following a target that itself moves softly gives a gentle start.
    this.aim.step(isLast ? 1 + RUN_ON : target, time);
    this.light.step(this.aim.value, time);
    this.follower.step(this.light.value, time);
    this.spread.step(isLast && this.light.value > 1 ? 1 : 0, time);
  }

  look(): RingLook {
    const light = Math.max(0, this.light.value);
    return {
      head: this.position,
      light,
      stretch: Math.max(0, light - this.follower.value) * 0.75,
      even: Math.min(1, Math.max(0, this.spread.value)),
      drift: (this.time / DRIFT_SECONDS) % 1,
    };
  }
}
