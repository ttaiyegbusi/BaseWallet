type Range = [from: number, to: number];

interface RangeSliderProps {
  /** Read out for each end, for example "Outbound". */
  label: string;
  min: number;
  max: number;
  step: number;
  value: Range;
  format: (value: number) => string;
  onChange: (value: Range) => void;
}

// Two sliders share one track, so only their thumbs take the pointer.
const INPUT =
  "pointer-events-none absolute inset-0 h-3 w-full appearance-none bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-2.5 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-brand [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-2.5 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-brand";

/** A slider with a handle at each end. */
export function RangeSlider({
  label,
  min,
  max,
  step,
  value,
  format,
  onChange,
}: RangeSliderProps) {
  const [from, to] = value;
  const percent = (amount: number) => ((amount - min) / (max - min)) * 100;
  const shared = { min, max, step, className: INPUT } as const;

  return (
    <div className="relative h-3">
      <div className="absolute inset-x-0 top-[5px] h-0.5 rounded-full bg-brand-line" />
      <div
        className="absolute top-[5px] h-0.5 bg-brand"
        style={{ left: `${percent(from)}%`, right: `${100 - percent(to)}%` }}
      />
      <input
        type="range"
        {...shared}
        aria-label={`${label}, from`}
        aria-valuetext={format(from)}
        value={from}
        // Keeps this handle reachable when both sit at the far end.
        style={{ zIndex: percent(from) > 50 ? 1 : 0 }}
        onChange={(event) =>
          onChange([Math.min(event.target.valueAsNumber, to), to])
        }
      />
      <input
        type="range"
        {...shared}
        aria-label={`${label}, to`}
        aria-valuetext={format(to)}
        value={to}
        onChange={(event) =>
          onChange([from, Math.max(event.target.valueAsNumber, from)])
        }
      />
    </div>
  );
}
