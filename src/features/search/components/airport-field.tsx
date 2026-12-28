import type { LucideIcon } from "lucide-react";
import { useId, useState } from "react";
import { Dropdown, type DropdownControl } from "@/components/dropdown";
import { AIRPORTS } from "@/features/flights/places";
import type { AirportCode } from "@/features/flights/types";
import { findAirports } from "../find-airports";
import { FieldText } from "./field";

interface AirportListProps {
  label: string;
  value: AirportCode | null;
  /** The other end of the flight, which can't be chosen twice. */
  exclude: AirportCode | null;
  onChoose: (airport: AirportCode) => void;
}

/** A search box with the airports it finds under it. */
function AirportList({ label, value, exclude, onChoose }: AirportListProps) {
  const listId = useId();
  const [typed, setTyped] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const found = findAirports(typed).filter((code) => code !== exclude);
  const active = found.at(activeIndex);
  const optionId = (code: AirportCode) => `${listId}-${code}`;

  function moveTo(index: number) {
    const next = (index + found.length) % found.length;
    setActiveIndex(next);
    document
      .getElementById(optionId(found[next]))
      ?.scrollIntoView({ block: "nearest" });
  }

  return (
    <div className="p-2 text-left">
      <input
        data-autofocus
        role="combobox"
        aria-label={`${label}: city or airport`}
        aria-expanded="true"
        aria-controls={listId}
        aria-activedescendant={active && optionId(active)}
        autoComplete="off"
        placeholder="Search city or airport"
        value={typed}
        onChange={(event) => {
          setTyped(event.target.value);
          setActiveIndex(0);
        }}
        onKeyDown={(event) => {
          // Enter chooses an airport here. It must not send the search.
          if (event.key === "Enter") {
            event.preventDefault();
            if (active) onChoose(active);
          } else if (event.key === "ArrowDown" && active) {
            event.preventDefault();
            moveTo(activeIndex + 1);
          } else if (event.key === "ArrowUp" && active) {
            event.preventDefault();
            moveTo(activeIndex - 1);
          }
        }}
        className="h-10 w-full rounded-xl bg-canvas px-3 text-base outline-offset-0 placeholder:text-muted sm:text-sm"
      />
      <ul
        id={listId}
        role="listbox"
        aria-label={label}
        className="mt-1 max-h-[272px] overflow-y-auto overscroll-contain"
      >
        {found.map((code, index) => (
          <li
            key={code}
            id={optionId(code)}
            role="option"
            aria-selected={code === value}
            // Keeps the cursor in the search box, so the list stays open.
            onMouseDown={(event) => event.preventDefault()}
            onMouseMove={() => setActiveIndex(index)}
            onClick={() => onChoose(code)}
            className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 ${index === activeIndex ? "bg-brand-faint" : ""}`}
          >
            <span className="min-w-0">
              <span className="block text-sm font-medium">
                {AIRPORTS[code].city}, {AIRPORTS[code].country}
              </span>
              <span className="block truncate text-xs leading-[18px] text-muted">
                {AIRPORTS[code].name}
              </span>
            </span>
            <span
              className={`text-[13px] font-medium ${code === value ? "text-brand-text" : "text-body"}`}
            >
              {code}
            </span>
          </li>
        ))}
      </ul>
      <p role="status" className="text-center text-[13px] text-body">
        {found.length === 0 && (
          <span className="block px-3 py-6">
            No airport matches “{typed.trim()}”.
          </span>
        )}
      </p>
    </div>
  );
}

interface AirportFieldProps extends AirportListProps {
  Icon: LucideIcon;
  align: "left" | "right";
  menu: DropdownControl;
}

export function AirportField({
  Icon,
  align,
  menu,
  onChoose,
  ...list
}: AirportFieldProps) {
  const { label, value } = list;
  return (
    <Dropdown
      control={menu}
      align={align}
      className="min-w-0 flex-1"
      trigger={
        <FieldText
          label={
            <>
              <Icon aria-hidden="true" className="size-4" />
              {label}
            </>
          }
          value={value && `${AIRPORTS[value].city} (${value})`}
          placeholder="City or Airport"
          className={align === "right" ? "items-end" : "items-start"}
        />
      }
      triggerClassName={`block w-full rounded-2xl py-[13px] ${align === "right" ? "pr-4 text-right" : "pl-4 text-left"}`}
      panelClassName="w-[min(340px,calc(100vw-56px))]"
    >
      {(close) => (
        <AirportList
          {...list}
          onChoose={(airport) => {
            onChoose(airport);
            close();
          }}
        />
      )}
    </Dropdown>
  );
}
