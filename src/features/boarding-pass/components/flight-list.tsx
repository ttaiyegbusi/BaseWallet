import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { BoardingPass } from "../passes";

const ROW_HEIGHT = 58;
const SLIDE = { type: "spring", visualDuration: 0.45, bounce: 0 } as const;

const routeOf = ({ from, to }: BoardingPass) => `${from.city} to ${to.city}`;

interface FlightListProps {
  /** One for each flight, in travel order. */
  passes: BoardingPass[];
  chosen: number;
  onChoose: (index: number, direction?: 1 | -1) => void;
}

/** Every flight in the trip, with a highlight on the one in front. */
export function FlightList({ passes, chosen, onChoose }: FlightListProps) {
  const isStill = useReducedMotion() ?? false;
  const height = passes.length * ROW_HEIGHT;
  const top = chosen * ROW_HEIGHT;
  return (
    <div
      role="group"
      aria-label="Flights"
      className="relative w-full rounded-[26px] bg-white/10 p-1.5"
    >
      {passes.map((pass, index) => (
        <button
          key={index}
          type="button"
          aria-pressed={index === chosen}
          onClick={() => onChoose(index)}
          className="block w-full rounded-[20px] text-left"
        >
          <FlightRow pass={pass} number={index + 1} />
        </button>
      ))}
      {/* The same rows in dark on white. Only the chosen one is let through, so
          the words change colour exactly where the highlight passes. */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{
          clipPath: `inset(${top}px 0px ${height - top - ROW_HEIGHT}px 0px round 20px)`,
        }}
        transition={isStill ? { duration: 0 } : SLIDE}
        className="pointer-events-none absolute inset-1.5 bg-white"
      >
        {passes.map((pass, index) => (
          <FlightRow key={index} pass={pass} number={index + 1} isDark />
        ))}
      </motion.div>
    </div>
  );
}

interface FlightRowProps {
  pass: BoardingPass;
  number: number;
  isDark?: boolean;
}

function FlightRow({ pass, number, isDark = false }: FlightRowProps) {
  return (
    <span
      style={{ height: ROW_HEIGHT }}
      className={`flex items-center gap-3.5 px-3.5 ${isDark ? "text-ink" : "text-white"}`}
    >
      <span
        className={`flex size-7 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold ${isDark ? "bg-brand-soft text-brand-text" : "bg-white/14"}`}
      >
        {number}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-medium">
          {routeOf(pass)}
        </span>
        <span
          className={`mt-0.5 block text-[13px] ${isDark ? "text-body" : "text-white/70"}`}
        >
          {pass.from.date}, {pass.from.time}
        </span>
      </span>
      {pass.seat && (
        <span className="text-[15px] font-semibold">
          <span className="sr-only">Seat </span>
          {pass.seat}
        </span>
      )}
    </span>
  );
}

/** The same choice in one line, for phones. */
export function FlightStepper({ passes, chosen, onChoose }: FlightListProps) {
  const count = passes.length;
  const button = "flex size-12 shrink-0 items-center justify-center";
  return (
    <div
      role="group"
      aria-label="Flights"
      className="flex w-full max-w-[333px] items-center rounded-full bg-white/14"
    >
      <button
        type="button"
        aria-label="Flight before"
        onClick={() => onChoose((chosen - 1 + count) % count, -1)}
        className={button}
      >
        <ChevronLeft aria-hidden="true" className="size-5" />
      </button>
      <div aria-live="polite" className="min-w-0 flex-1 text-center">
        <motion.div
          key={chosen}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
        >
          <p className="text-xs text-white/70">
            Flight {chosen + 1} of {count}
          </p>
          <p className="truncate font-medium">{routeOf(passes[chosen])}</p>
        </motion.div>
      </div>
      <button
        type="button"
        aria-label="Next flight"
        onClick={() => onChoose((chosen + 1) % count, 1)}
        className={button}
      >
        <ChevronRight aria-hidden="true" className="size-5" />
      </button>
    </div>
  );
}
