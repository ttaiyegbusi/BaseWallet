import { Sparkles } from "lucide-react";
import { type FormEvent, useState } from "react";
import { Panel, panelCard } from "@/components/panel";
import type { Filters } from "../filters";
import { AIRPORTS } from "../places";
import { readSmartFilters } from "../smart-filters";
import type { SearchedFlight } from "../types";

interface SmartFiltersProps {
  /** The first flight searched for. */
  flight: SearchedFlight;
  onApply: (change: Partial<Filters>) => void;
}

/** Sets the other filters from a sentence. */
export function SmartFilters({ flight, onApply }: SmartFiltersProps) {
  const [sentence, setSentence] = useState("");
  const [notUnderstood, setNotUnderstood] = useState(false);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const found = readSmartFilters(sentence, AIRPORTS[flight.to].city);
    setNotUnderstood(found === null);
    if (found) onApply(found);
  }

  return (
    <Panel
      title={
        <span className="flex items-center gap-1.5">
          <Sparkles aria-hidden="true" className="size-4 text-body" />
          Smart Filters
        </span>
      }
      collapsible
    >
      <form onSubmit={handleSubmit} className={`${panelCard} p-3`}>
        <textarea
          aria-label="Describe the flight you want"
          value={sentence}
          onChange={(event) => {
            setSentence(event.target.value);
            setNotUnderstood(false);
          }}
          placeholder={`Try “Nonstop flights under ₦1.5 million” or “Leave ${AIRPORTS[flight.from].city} after 6 pm”.`}
          className="block h-20 w-full resize-none rounded-xl border border-line p-2 text-[13px] leading-[18px] placeholder:text-muted"
        />
        <p role="status" className="text-xs text-danger-text">
          {notUnderstood && (
            <span className="block pt-1.5">
              Try a price, a number of stops, a time or an airline.
            </span>
          )}
        </p>
        <button
          type="submit"
          disabled={!sentence.trim()}
          className="mt-2 h-7 w-full rounded-full bg-brand text-[13px] font-medium text-white transition-colors disabled:bg-line disabled:text-muted"
        >
          Apply filters
        </button>
      </form>
    </Panel>
  );
}
