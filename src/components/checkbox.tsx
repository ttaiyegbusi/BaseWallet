import { Check } from "lucide-react";
import type { ComponentProps } from "react";

export function Checkbox({
  className = "",
  ...props
}: Omit<ComponentProps<"input">, "type">) {
  return (
    <span className={`relative flex size-4 shrink-0 ${className}`}>
      <input
        type="checkbox"
        {...props}
        className="peer size-4 cursor-pointer appearance-none rounded-sm border border-line-strong bg-white shadow-[0_1px_2px_rgb(15_19_31/0.08)] transition-colors checked:border-brand checked:bg-brand"
      />
      <Check
        aria-hidden="true"
        strokeWidth={3.5}
        className="pointer-events-none absolute inset-0.5 size-3 text-white opacity-0 peer-checked:opacity-100"
      />
    </span>
  );
}
