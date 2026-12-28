import { ChevronDown } from "lucide-react";
import { Dropdown } from "@/components/dropdown";
import {
  groupTotal,
  isAllowedGroup,
  MAX_CHECKED_BAGS,
  MAX_TRAVELLERS,
} from "@/features/flights/search";
import type { GroupSize } from "@/features/flights/types";
import type { TravellerType } from "@/features/travellers/types";
import { ONE_ADULT } from "../form";
import { Counter } from "./counter";
import { fieldPill } from "./field";

const TYPES: { type: TravellerType; name: string; note: string }[] = [
  { type: "adult", name: "Adults", note: "12 and older" },
  { type: "child", name: "Children", note: "2 to 11" },
  { type: "infant", name: "Infants", note: "Under 2, one for each adult" },
];
const arrow = <ChevronDown aria-hidden="true" className="size-4 text-muted" />;

interface TravellersFieldProps {
  /** Null until changed. */
  value: GroupSize | null;
  onChange: (group: GroupSize) => void;
}

export function TravellersField({ value, onChange }: TravellersFieldProps) {
  const group = value ?? ONE_ADULT;
  const total = groupTotal(group);
  const withCount = (type: TravellerType, count: number): GroupSize => ({
    ...group,
    [type]: count,
  });
  return (
    <Dropdown
      align="left"
      trigger={
        <>
          {value
            ? `${total} ${total === 1 ? "Traveller" : "Travellers"}`
            : "Travellers"}
          {arrow}
        </>
      }
      triggerClassName={fieldPill}
      panelClassName="w-[280px] px-4 py-2"
    >
      {() => (
        <>
          {TYPES.map(({ type, name, note }) => (
            <Counter
              key={type}
              name={name}
              note={note}
              value={group[type]}
              canRemove={
                group[type] > 0 &&
                isAllowedGroup(withCount(type, group[type] - 1))
              }
              canAdd={isAllowedGroup(withCount(type, group[type] + 1))}
              onChange={(count) => onChange(withCount(type, count))}
            />
          ))}
          <p className="border-t border-line py-2 text-xs text-muted">
            Up to {MAX_TRAVELLERS} travellers in one booking.
          </p>
        </>
      )}
    </Dropdown>
  );
}

interface BagsFieldProps {
  value: number;
  onChange: (checkedBags: number) => void;
}

export function BagsField({ value, onChange }: BagsFieldProps) {
  return (
    <Dropdown
      align="left"
      trigger={
        <>
          {value === 0
            ? "Bags"
            : `${value} Checked ${value === 1 ? "bag" : "bags"} each`}
          {arrow}
        </>
      }
      triggerClassName={fieldPill}
      panelClassName="w-[280px] max-sm:-left-28 px-4 py-2"
    >
      {() => (
        <>
          <Counter
            name="Checked bags"
            note="For each traveller, up to 23kg"
            value={value}
            canRemove={value > 0}
            canAdd={value < MAX_CHECKED_BAGS}
            onChange={onChange}
          />
          <p className="border-t border-line py-2 text-xs text-muted">
            A 10kg cabin bag is included on every flight.
          </p>
        </>
      )}
    </Dropdown>
  );
}
