import { ArrowRightLeft, PlaneLanding, PlaneTakeoff } from "lucide-react";
import type { FieldId, FlightRow, MenuFor } from "../form";
import { AirportField } from "./airport-field";
import { fieldCard } from "./field";

interface RouteFieldProps {
  row: FlightRow;
  className: string;
  menuFor: MenuFor;
  onChange: (field: FieldId, change: Partial<FlightRow>) => void;
  onSwap: () => void;
}

/** From and To, with a button between them that swaps the two. */
export function RouteField({
  row,
  className,
  menuFor,
  onChange,
  onSwap,
}: RouteFieldProps) {
  const line = "h-px w-3 bg-line sm:w-5";
  return (
    <div className={`${fieldCard} flex items-center gap-2 ${className}`}>
      <AirportField
        label="From"
        menu={menuFor(`from-${row.id}`)}
        Icon={PlaneTakeoff}
        align="left"
        value={row.from}
        exclude={row.to}
        onChoose={(from) => onChange(`from-${row.id}`, { from })}
      />
      <span aria-hidden="true" className={line} />
      <button
        type="button"
        aria-label="Swap From and To"
        disabled={!row.from && !row.to}
        onClick={onSwap}
        className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand text-white transition-transform enabled:active:scale-90"
      >
        <ArrowRightLeft aria-hidden="true" className="size-3.5" />
      </button>
      <span aria-hidden="true" className={line} />
      <AirportField
        label="To"
        menu={menuFor(`to-${row.id}`)}
        Icon={PlaneLanding}
        align="right"
        value={row.to}
        exclude={row.from}
        onChoose={(to) => onChange(`to-${row.id}`, { to })}
      />
    </div>
  );
}
