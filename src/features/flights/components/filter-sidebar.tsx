import { type ReactNode, useState } from "react";
import { Checkbox } from "@/components/checkbox";
import { Panel, panelCard } from "@/components/panel";
import { RangeSlider } from "@/components/range-slider";
import { formatNaira } from "@/lib/format-naira";
import {
  DAY_END,
  type Filters,
  isLongTrip,
  lowestFare,
  type Range,
  type StopFilter,
  stopFilterOf,
} from "../filters";
import { journeyMinutes, layovers, stopAirports } from "../journey";
import { AIRLINE_NAMES, AIRPORTS } from "../places";
import { formatDuration, formatMinuteOfDay } from "../time";
import { tripType } from "../search";
import type { Cabin, FlightSearch, Offer } from "../types";
import { SmartFilters } from "./smart-filters";

const AIRPORTS_SHOWN = 4;
const SLIDER_MINUTES = 10;

const STOPS: { value: StopFilter; name: string }[] = [
  { value: "0", name: "Nonstop" },
  { value: "1", name: "1 stop" },
  { value: "2+", name: "2+ stops" },
];
const CABINS: { value: Cabin; name: string }[] = [
  { value: "economy", name: "Economy" },
  { value: "premium", name: "Premium Economy" },
  { value: "business", name: "Business" },
];

const toggle = <T,>(list: T[], value: T): T[] =>
  list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];

const unique = <T,>(list: T[]): T[] => [...new Set(list)];

interface OptionProps {
  name: ReactNode;
  note?: string;
  checked: boolean;
  onChange: () => void;
}

function Option({ name, note, checked, onChange }: OptionProps) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-2 py-1.5 text-[13px]">
      <span>
        {name}
        {note && (
          <span className="mt-0.5 block text-xs text-muted">{note}</span>
        )}
      </span>
      <Checkbox checked={checked} onChange={onChange} />
    </label>
  );
}

interface RangeFilterProps {
  name: string;
  limits: Range;
  /** Null when the filter is off. */
  value: Range | null;
  step: number;
  format: (minutes: number) => string;
  onChange: (value: Range | null) => void;
}

function RangeFilter({
  name,
  limits,
  value,
  step,
  format,
  onChange,
}: RangeFilterProps) {
  const [min, max] = limits;
  const [from, to] = value ?? limits;
  return (
    <div className="py-1.5 text-[13px]">
      <p className="mb-1.5 flex justify-between">
        {name}
        <span className="text-muted">
          {format(from)} – {format(to)}
        </span>
      </p>
      <RangeSlider
        label={name}
        min={min}
        max={max}
        step={step}
        value={[from, to]}
        format={format}
        onChange={(next) =>
          onChange(next[0] === min && next[1] === max ? null : next)
        }
      />
    </div>
  );
}

const formatClock = (minute: number) =>
  formatMinuteOfDay(Math.min(minute, DAY_END - 1));

/** Slider ends that take in every value and land on a step. */
function limitsOf(values: number[]): Range {
  return [
    Math.floor(Math.min(...values) / SLIDER_MINUTES) * SLIDER_MINUTES,
    Math.ceil(Math.max(...values) / SLIDER_MINUTES) * SLIDER_MINUTES,
  ];
}

const airportsOf = (offer: Offer) => offer.journeys.flatMap(stopAirports);

interface FilterSidebarProps {
  search: FlightSearch;
  /** Every flight on the chosen date, before filtering. There is at least one. */
  offers: Offer[];
  filters: Filters;
  onChange: (change: Partial<Filters>) => void;
}

export function FilterSidebar({
  search,
  offers,
  filters,
  onChange,
}: FilterSidebarProps) {
  const [showAllAirports, setShowAllAirports] = useState(false);

  const fromPrice = (matching: Offer[]) => {
    const fare = lowestFare(matching);
    return fare === null ? "No results" : `From ${formatNaira(fare)}`;
  };
  const airports = unique(offers.flatMap(airportsOf));
  const airlines = unique(offers.map((offer) => offer.airline));
  const waits = offers.flatMap((offer) =>
    offer.journeys.flatMap(layovers).map((stop) => stop.minutes),
  );
  const durations = limitsOf(offers.map((o) => journeyMinutes(o.journeys[0])));
  const group = `${panelCard} px-3 py-2`;

  return (
    <div className="flex flex-col gap-2">
      <SmartFilters flight={search.flights[0]} onApply={onChange} />

      <Panel title="Stops" collapsible>
        <div className={group}>
          {STOPS.map(({ value, name }) => (
            <Option
              key={value}
              name={name}
              note={fromPrice(offers.filter((o) => stopFilterOf(o) === value))}
              checked={filters.stops.includes(value)}
              onChange={() => onChange({ stops: toggle(filters.stops, value) })}
            />
          ))}
        </div>
      </Panel>

      <Panel title="Baggage" collapsible>
        <div className={group}>
          <Option
            name="Cabin bag included"
            checked={filters.cabinBag}
            onChange={() => onChange({ cabinBag: !filters.cabinBag })}
          />
          <Option
            name="Checked bag included"
            checked={filters.checkedBag}
            onChange={() => onChange({ checkedBag: !filters.checkedBag })}
          />
        </div>
      </Panel>

      <Panel title="Cabin class" collapsible>
        <div className={group}>
          {CABINS.map(({ value, name }) => (
            <Option
              key={value}
              name={name}
              checked={filters.cabins.includes(value)}
              onChange={() =>
                onChange({ cabins: toggle(filters.cabins, value) })
              }
            />
          ))}
        </div>
      </Panel>

      <Panel title="Flight preferences" collapsible>
        <div className={group}>
          <Option
            name="Wi-Fi on board"
            checked={filters.wifi}
            onChange={() => onChange({ wifi: !filters.wifi })}
          />
          <Option
            name={
              <span title="Trips that put two airlines together">
                Hacker Fares<sup>1</sup>
              </span>
            }
            checked={filters.mixedAirlines}
            onChange={() => onChange({ mixedAirlines: !filters.mixedAirlines })}
          />
          <Option
            name="Red-eye flights"
            checked={filters.redEye}
            onChange={() => onChange({ redEye: !filters.redEye })}
          />
          <Option
            name={`${offers.filter(isLongTrip).length} longer flights`}
            checked={filters.longer}
            onChange={() => onChange({ longer: !filters.longer })}
          />
        </div>
      </Panel>

      <Panel title="Departure Times" collapsible>
        <div className={group}>
          <RangeFilter
            name="Outbound"
            limits={[0, DAY_END]}
            step={30}
            value={filters.outboundTime}
            format={formatClock}
            onChange={(outboundTime) => onChange({ outboundTime })}
          />
          {tripType(search) === "return" && (
            <RangeFilter
              name="Return"
              limits={[0, DAY_END]}
              step={30}
              value={filters.returnTime}
              format={formatClock}
              onChange={(returnTime) => onChange({ returnTime })}
            />
          )}
        </div>
      </Panel>

      {durations[0] < durations[1] && (
        <Panel title="Flight duration" collapsible>
          <div className={group}>
            <RangeFilter
              name="Duration"
              limits={durations}
              step={SLIDER_MINUTES}
              value={filters.duration}
              format={formatDuration}
              onChange={(duration) => onChange({ duration })}
            />
          </div>
        </Panel>
      )}

      {waits.length > 0 && (
        <>
          <Panel title="Layovers" collapsible>
            <div className={group}>
              <RangeFilter
                name="Layover duration"
                limits={[0, limitsOf(waits)[1]]}
                step={SLIDER_MINUTES}
                value={filters.layover}
                format={formatDuration}
                onChange={(layover) => onChange({ layover })}
              />
            </div>
          </Panel>
          <Panel title="Connection airports" collapsible>
            <div className={group}>
              {airports
                .slice(0, showAllAirports ? undefined : AIRPORTS_SHOWN)
                .map((code) => (
                  <Option
                    key={code}
                    name={`${AIRPORTS[code].city} (${code})`}
                    note={fromPrice(
                      offers.filter((o) => airportsOf(o).includes(code)),
                    )}
                    checked={filters.airports.includes(code)}
                    onChange={() =>
                      onChange({ airports: toggle(filters.airports, code) })
                    }
                  />
                ))}
              {airports.length > AIRPORTS_SHOWN && (
                <button
                  type="button"
                  aria-expanded={showAllAirports}
                  onClick={() => setShowAllAirports(!showAllAirports)}
                  className="w-full py-1 text-center text-xs text-brand-text"
                >
                  {showAllAirports
                    ? "Show fewer airports"
                    : `Show all airports (${airports.length})`}
                </button>
              )}
            </div>
          </Panel>
        </>
      )}

      <Panel title="Airlines" collapsible>
        <div className={group}>
          {airlines.map((airline) => (
            <Option
              key={airline}
              name={AIRLINE_NAMES[airline]}
              note={fromPrice(offers.filter((o) => o.airline === airline))}
              checked={filters.airlines.includes(airline)}
              onChange={() =>
                onChange({ airlines: toggle(filters.airlines, airline) })
              }
            />
          ))}
        </div>
      </Panel>
    </div>
  );
}
