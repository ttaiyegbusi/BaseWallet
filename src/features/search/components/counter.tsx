import { Minus, Plus } from "lucide-react";

interface CounterProps {
  name: string;
  note: string;
  value: number;
  canRemove: boolean;
  canAdd: boolean;
  onChange: (value: number) => void;
}

/** A name with a minus and a plus button beside it. */
export function Counter({
  name,
  note,
  value,
  canRemove,
  canAdd,
  onChange,
}: CounterProps) {
  const button =
    "flex size-8 items-center justify-center rounded-full bg-canvas transition-colors enabled:hover:bg-brand-soft disabled:text-seat-taken";
  return (
    <div
      role="group"
      aria-label={name}
      className="flex items-center justify-between py-2"
    >
      <div>
        <p className="text-sm font-medium">{name}</p>
        <p className="text-xs leading-[18px] text-muted">{note}</p>
      </div>
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label="Remove one"
          disabled={!canRemove}
          onClick={() => onChange(value - 1)}
          className={button}
        >
          <Minus aria-hidden="true" className="size-4" />
        </button>
        <span
          aria-live="polite"
          className="w-7 text-center text-sm font-medium"
        >
          {value}
        </span>
        <button
          type="button"
          aria-label="Add one"
          disabled={!canAdd}
          onClick={() => onChange(value + 1)}
          className={button}
        >
          <Plus aria-hidden="true" className="size-4" />
        </button>
      </div>
    </div>
  );
}
