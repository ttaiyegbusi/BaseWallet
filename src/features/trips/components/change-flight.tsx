import { Clock, Sunrise } from "lucide-react";
import { useState } from "react";
import { AirlineLogo } from "@/features/flights/components/airline-logo";
import { JourneySummary } from "@/features/flights/components/journey-summary";
import {
  airlineName,
  firstLeg,
  journeyMinutes,
  lastLeg,
  stopsLabel,
} from "@/features/flights/journey";
import { departDateOf } from "@/features/flights/search";
import {
  dateParts,
  formatDate,
  formatDuration,
  formatTime,
} from "@/features/flights/time";
import type { Journey, Offer } from "@/features/flights/types";
import { formatNaira, formatNairaShort } from "@/lib/format-naira";
import { cityOf, describeDays, describeTravellers } from "../describe";
import {
  describeEffects,
  describePriceChange,
  describeWaits,
  type FlightDay,
  flightsTotal,
  labelsFor,
  longWaits,
  shortDuration,
  sortSuggestions,
} from "../flight-choices";
import { datesThere } from "../plan";
import type { TripBrief } from "../types";
import { useFlightDays } from "../use-trip-flights";

/** How many flights show before "See all". */
const SUGGESTIONS = 3;

const times = (journey: Journey): string =>
  `${formatTime(firstLeg(journey).departs)} to ${formatTime(lastLeg(journey).arrives)}`;

/** "+₦40K" on a day, for its cheapest flight */
function dayPrice({ offers }: FlightDay, current: Offer): string {
  if (offers.length === 0) return "None";
  const change = Math.min(...offers.map(flightsTotal)) - flightsTotal(current);
  if (change === 0) return "Same";
  return `${change > 0 ? "+" : "−"}${formatNairaShort(Math.abs(change))}`;
}

function Days({
  days,
  current,
  selected,
  onSelect,
}: {
  days: FlightDay[];
  current: Offer;
  selected: string;
  onSelect: (date: string) => void;
}) {
  return (
    <ul
      aria-label="Day to leave"
      className="-mx-4 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:px-0"
    >
      {days.map((day) => {
        const { weekday, day: number, month } = dateParts(day.date);
        const isNow = day.date === departDateOf(current.search);
        return (
          <li key={day.date} className="min-w-[68px] flex-1">
            <button
              type="button"
              aria-pressed={day.date === selected}
              disabled={day.offers.length === 0}
              onClick={() => onSelect(day.date)}
              className="w-full rounded-2xl border border-line py-2 text-center transition-colors hover:bg-canvas disabled:bg-canvas disabled:text-muted aria-pressed:border-brand aria-pressed:bg-brand-soft"
            >
              <span className="block text-xs text-body">
                {weekday} {number}
                <span className="sr-only"> {month}</span>
              </span>
              <span className="mt-0.5 block text-[13px] font-medium">
                {isNow ? "Now" : dayPrice(day, current)}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

interface OptionProps {
  offer: Offer;
  current: Offer;
  labels: string[];
  isSelected: boolean;
  onSelect: () => void;
}

function Option({ offer, current, labels, isSelected, onSelect }: OptionProps) {
  const [out, back] = offer.journeys;
  const [wait] = longWaits(offer);
  const effects = describeEffects(offer, current);
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={onSelect}
      className={`w-full rounded-2xl border p-4 text-left transition-colors ${
        isSelected
          ? "border-brand bg-brand-faint"
          : "border-line hover:bg-canvas"
      }`}
    >
      <span className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1.5">
        <AirlineLogo airline={offer.airline} className="size-7" />
        <span className="font-medium">{airlineName(offer)}</span>
        {labels.map((label) => (
          <span
            key={label}
            className="rounded-full bg-done-soft px-2 py-0.5 text-xs text-done-text"
          >
            {label}
          </span>
        ))}
        <span className="ml-auto font-semibold">
          {describePriceChange(offer, current)}
        </span>
      </span>
      <JourneySummary journey={out} />
      <span className="mt-3 block border-t border-line pt-2.5 text-[13px] text-body">
        Back {formatDate(firstLeg(back).departs)}, {times(back)} ·{" "}
        {stopsLabel(back)}
      </span>
      <span className="mt-1.5 flex items-center gap-1.5 text-[13px] text-brand-text">
        <Sunrise aria-hidden="true" className="size-3.5 shrink-0" />
        {effects.at(-1)}
      </span>
      {wait && (
        <span className="mt-1.5 flex items-center gap-1.5 text-[13px] text-warn-text">
          <Clock aria-hidden="true" className="size-3.5 shrink-0" />
          {shortDuration(wait.minutes)} wait in {cityOf(wait.airport)}
        </span>
      )}
    </button>
  );
}

function InYourTrip({ offer }: { offer: Offer }) {
  const [out] = offer.journeys;
  return (
    <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl bg-canvas px-4 py-3">
      <span className="text-[13px] text-body">In your trip</span>
      <span className="font-medium">{times(out)}</span>
      <span className="text-[13px] text-body">
        {airlineName(offer)} · {formatDuration(journeyMinutes(out))} ·{" "}
        {stopsLabel(out)}
      </span>
    </p>
  );
}

const bagsOf = ({ checkedBag }: Offer): string =>
  checkedBag
    ? `${checkedBag.count} checked bags of ${checkedBag.kg}kg each`
    : "No checked bag";

/** What the change does and costs, before it is made. */
function Confirm({
  offer,
  current,
  onSwitch,
}: {
  offer: Offer;
  current: Offer;
  onSwitch: () => void;
}) {
  const hasOtherBags = bagsOf(offer) !== bagsOf(current);
  return (
    <div className="shrink-0 border-t border-line px-4 py-3 transition duration-300 ease-glide sm:px-6 starting:translate-y-4 starting:opacity-0">
      <p role="status" className="text-body">
        {[
          ...describeEffects(offer, current),
          ...describeWaits(offer),
          ...(hasOtherBags ? [bagsOf(offer)] : []),
        ].join(" · ")}
      </p>
      <div className="mt-2.5 flex items-center justify-between gap-3">
        <p className="text-[13px] text-body">
          <span className="block text-lg leading-6 font-semibold text-ink">
            {formatNaira(flightsTotal(offer))}
          </span>
          New total, {describePriceChange(offer, current).toLowerCase()}
        </p>
        <button
          type="button"
          onClick={onSwitch}
          className="h-11 rounded-full bg-brand px-5 font-medium whitespace-nowrap text-white"
        >
          Switch flight
        </button>
      </div>
    </div>
  );
}

interface ChangeFlightProps {
  current: Offer;
  brief: TripBrief;
  onSwitch: (offer: Offer) => void;
}

/** Other flights and days for the same trip. */
export function ChangeFlight({ current, brief, onSwitch }: ChangeFlightProps) {
  const [date, setDate] = useState(departDateOf(current.search));
  const [selected, setSelected] = useState<Offer | null>(null);
  const [isShowingAll, setIsShowingAll] = useState(false);
  const answer = useFlightDays(current, brief);
  const [out] = current.search.flights;

  const days = answer && answer !== "failed" ? answer.found : null;
  const offers = days?.find((day) => day.date === date)?.offers ?? [];
  const sorted = sortSuggestions(offers, current);
  const shown = isShowingAll ? sorted : sorted.slice(0, SUGGESTIONS);

  function selectDate(next: string) {
    setDate(next);
    setSelected(null);
    setIsShowingAll(false);
  }

  return (
    <>
      <div className="relative min-h-0 flex-1 overflow-y-auto px-4 pb-6 sm:px-6">
        <p className="text-brand-text">
          {cityOf(out.from)} to {cityOf(out.to)} ·{" "}
          {describeTravellers(current.search.group)}
        </p>
        <h2 className="mt-0.5 mb-4 font-heading text-[28px] leading-9 font-extrabold tracking-[-0.02em] text-title">
          Change your flight
        </h2>
        {answer === "failed" && (
          <p role="status" className="rounded-2xl bg-canvas p-4 text-body">
            The other flights didn&apos;t load. Check your connection, then
            close this and open it again.
          </p>
        )}
        {!answer && (
          <div role="status">
            <span className="sr-only">Looking for other flights</span>
            {["h-[58px]", "mt-9 h-12", "mt-9 h-44", "mt-2 h-44"].map((size) => (
              <div
                key={size}
                className={`${size} animate-pulse rounded-2xl bg-canvas motion-reduce:animate-none`}
              />
            ))}
          </div>
        )}
        {days && (
          <>
            <Days
              days={days}
              current={current}
              selected={date}
              onSelect={selectDate}
            />
            <p className="mt-2 text-[13px] text-body">
              Another day moves your whole trip. You keep your{" "}
              {describeDays(datesThere(current).length)} in {cityOf(out.to)}.
            </p>
            <InYourTrip offer={current} />
            <h3 className="mt-5 mb-2 font-medium">
              {sorted.length === 0
                ? "No other flights on this day"
                : isShowingAll || sorted.length <= SUGGESTIONS
                  ? "Other flights"
                  : "Best picks"}
            </h3>
            <ul className="flex flex-col gap-2">
              {shown.map((offer) => (
                <li key={offer.reference}>
                  <Option
                    offer={offer}
                    current={current}
                    labels={labelsFor(offer, offers)}
                    isSelected={offer === selected}
                    onSelect={() => setSelected(offer)}
                  />
                </li>
              ))}
            </ul>
            {shown.length < sorted.length && (
              <button
                type="button"
                onClick={() => setIsShowingAll(true)}
                className="mt-3 h-11 w-full rounded-full bg-canvas font-medium text-brand-text transition-colors hover:bg-panel"
              >
                See all {sorted.length} flights
              </button>
            )}
          </>
        )}
      </div>
      {selected && (
        <Confirm
          offer={selected}
          current={current}
          onSwitch={() => onSwitch(selected)}
        />
      )}
    </>
  );
}
