import { Check, ChevronDown } from "lucide-react";
import { Dropdown, type DropdownControl } from "@/components/dropdown";
import { CABIN_NAMES } from "@/features/flights/components/journey-timeline";
import type { Cabin } from "@/features/flights/types";
import { fieldCard, fieldPill, FieldText, openRing } from "./field";

interface CabinFieldProps {
  value: Cabin | null;
  /** A pill takes less room, for when there are several flights. */
  asPill?: boolean;
  menu: DropdownControl;
  onChoose: (cabin: Cabin) => void;
}

export function CabinField({ value, asPill, menu, onChoose }: CabinFieldProps) {
  const name = value && CABIN_NAMES[value];
  const arrow = (
    <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-muted" />
  );
  return (
    <Dropdown
      control={menu}
      align={asPill ? "left" : "right"}
      className={asPill ? "" : `${fieldCard} size-full`}
      trigger={
        asPill ? (
          <>
            {name ?? "Cabin class"}
            {arrow}
          </>
        ) : (
          <>
            <FieldText
              label="Cabin class"
              value={name}
              placeholder="Choose class"
            />
            {arrow}
          </>
        )
      }
      triggerClassName={
        asPill
          ? fieldPill
          : `flex w-full items-center justify-between gap-2 rounded-2xl py-[13px] pr-5 pl-4 text-left ${openRing}`
      }
      panelClassName="w-[220px] p-2"
    >
      {(close) => (
        <ul aria-label="Cabin class">
          {(Object.keys(CABIN_NAMES) as Cabin[]).map((cabin, index) => (
            <li key={cabin}>
              <button
                type="button"
                data-autofocus={
                  (value ? cabin === value : index === 0) || undefined
                }
                aria-pressed={cabin === value}
                onClick={() => {
                  onChoose(cabin);
                  close();
                }}
                className="flex h-10 w-full items-center justify-between rounded-xl px-3 text-sm transition-colors hover:bg-canvas"
              >
                {CABIN_NAMES[cabin]}
                {cabin === value && (
                  <Check aria-hidden="true" className="size-4 text-brand" />
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </Dropdown>
  );
}
