import { Plane } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { type BoardingPass, routeStops, shortNames } from "../passes";

const FLY = { type: "spring", visualDuration: 0.6, bounce: 0.12 } as const;

interface RoutePickerProps {
  /** One for each flight, in travel order. */
  passes: BoardingPass[];
  chosen: number;
  onChoose: (index: number) => void;
}

/** The whole trip as one line. Pressing a part of it picks that flight. */
export function RoutePicker({ passes, chosen, onChoose }: RoutePickerProps) {
  const isStill = useReducedMotion() ?? false;
  const count = passes.length;
  const pass = passes[chosen];
  return (
    <div
      role="group"
      aria-label="Flights"
      className="w-full rounded-[22px] bg-white/10 px-9 pt-2 pb-2.5 lg:rounded-[26px] lg:pt-4 lg:pb-4"
    >
      <div className="relative flex h-12">
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-3.5 border-t-2 border-dotted border-white/40"
        />
        <motion.span
          aria-hidden="true"
          initial={false}
          animate={{ x: `${chosen * 100}%` }}
          transition={isStill ? { duration: 0 } : FLY}
          style={{ width: `${100 / count}%` }}
          className="absolute top-0 left-0 flex h-[30px] items-center justify-center"
        >
          <span className="absolute inset-x-0 h-[3px] rounded-full bg-white" />
          <span className="relative flex size-[26px] items-center justify-center rounded-full bg-white text-brand-text">
            <Plane className="size-3.5 rotate-45 fill-current" />
          </span>
        </motion.span>
        {routeStops(passes).map((stop, index) => {
          const isOnFlight = index === chosen || index === chosen + 1;
          return (
            <span
              key={index}
              aria-hidden="true"
              style={{ left: `${(index / count) * 100}%` }}
              className={`absolute top-[9px] flex w-0 flex-col items-center gap-2 text-[13px] leading-4 font-semibold transition-colors duration-300 ${isOnFlight ? "text-white" : "text-white/65"}`}
            >
              <span
                className={`size-3 shrink-0 rounded-full border-2 border-white transition-colors duration-300 ${isOnFlight ? "bg-white" : "bg-[#1b459b]"}`}
              />
              {stop}
            </span>
          );
        })}
        {passes.map(({ from, to }, index) => (
          <button
            key={index}
            type="button"
            aria-label={`Flight ${index + 1} of ${count}, ${from.city} to ${to.city}, ${from.date}, ${from.time}`}
            aria-pressed={index === chosen}
            onClick={() => onChoose(index)}
            className="relative flex-1 rounded-xl transition-colors hover:bg-white/8"
          />
        ))}
      </div>
      <div className="-mx-4 mt-3 flex items-baseline justify-between gap-3 border-t border-white/14 pt-3 max-lg:hidden">
        <p className="truncate text-[15px] font-medium">
          {pass.from.city} to {pass.to.city}
        </p>
        <p className="shrink-0 text-[13px] text-white/75">
          {pass.from.date}, {pass.from.time}
        </p>
      </div>
    </div>
  );
}

interface PeoplePickerProps {
  /** One for each traveller on the flight. */
  passes: BoardingPass[];
  chosen: number;
  onChoose: (index: number) => void;
}

/** Everyone on the flight: two columns, or one line that slides on phones. */
export function PeoplePicker({ passes, chosen, onChoose }: PeoplePickerProps) {
  const isStill = useReducedMotion() ?? false;
  const rowRef = useRef<HTMLDivElement>(null);
  const names = shortNames(passes.map(({ traveller }) => traveller));

  // The pass can be swiped too, so the chosen person has to come into view.
  useEffect(() => {
    const row = rowRef.current;
    const person = row?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (!row || !person) return;
    const middle = person.offsetLeft + person.offsetWidth / 2;
    row.scrollTo({
      left: middle - row.clientWidth / 2,
      behavior: isStill ? "auto" : "smooth",
    });
  }, [chosen, isStill]);

  return (
    <div
      ref={rowRef}
      role="group"
      aria-label="Travellers"
      className="relative flex [scrollbar-width:none] max-lg:w-[calc(100%+40px)] max-lg:shrink-0 max-lg:overflow-x-auto max-lg:px-5 max-lg:before:m-auto max-lg:after:m-auto lg:grid lg:w-full lg:grid-cols-2 lg:gap-1 lg:rounded-[26px] lg:bg-white/10 lg:p-1.5"
    >
      {passes.map(({ id, traveller, seat }, index) => {
        const isChosen = index === chosen;
        return (
          <button
            key={id}
            type="button"
            aria-label={seat ? `${traveller}, seat ${seat}` : traveller}
            aria-pressed={isChosen}
            onClick={() => onChoose(index)}
            className={`flex shrink-0 items-center transition-colors duration-300 max-lg:w-[62px] max-lg:flex-col max-lg:gap-1 lg:h-11 lg:min-w-0 lg:gap-2.5 lg:rounded-[20px] lg:px-2 lg:text-left ${
              isChosen ? "lg:bg-white lg:text-ink" : "lg:hover:bg-white/10"
            }`}
          >
            <span
              className={`flex size-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition-colors duration-300 lg:size-7 lg:text-xs ${
                isChosen
                  ? "bg-white text-brand-text lg:bg-brand-soft"
                  : "bg-white/16"
              }`}
            >
              {initials(traveller)}
            </span>
            <span
              className={`max-w-full truncate max-lg:px-0.5 max-lg:text-xs lg:flex-1 lg:font-medium ${isChosen ? "max-lg:font-semibold" : "max-lg:text-white/80"}`}
            >
              {names[index]}
            </span>
            {seat && (
              <span className="pr-1.5 text-[13px] font-semibold max-lg:hidden">
                {seat}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/** The first and last initial, for example "CO", or 4 for "Traveller 4". */
function initials(name: string): string {
  const words = name.split(" ").filter(Boolean);
  const last = words.length > 1 ? words[words.length - 1] : "";
  if (/^\d+$/.test(last)) return last;
  return `${words[0]?.[0] ?? ""}${last[0] ?? ""}`.toUpperCase();
}
