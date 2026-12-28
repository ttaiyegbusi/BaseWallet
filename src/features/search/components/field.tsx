import type { ReactNode } from "react";

/** The grey card a field sits on. */
export const fieldCard = "rounded-2xl bg-canvas";

interface FieldTextProps {
  label: ReactNode;
  value: string | null;
  placeholder: string;
  className?: string;
}

/** A small label with the chosen value, or a hint, under it. */
export function FieldText({
  label,
  value,
  placeholder,
  className = "",
}: FieldTextProps) {
  return (
    <span className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      <span className="flex items-center gap-1 text-xs leading-4 text-body">
        {label}
      </span>
      <span
        className={`max-w-full truncate text-sm leading-5 ${value ? "font-medium text-ink" : "text-muted"}`}
      >
        {value ?? placeholder}
      </span>
    </span>
  );
}

/** Outlines a field while its menu is open. */
export const openRing = "ring-brand transition-shadow aria-expanded:ring-1";

/** A grey pill under the fields. */
export const fieldPill =
  "flex h-9 items-center gap-2 rounded-full bg-canvas px-3 text-sm font-medium whitespace-nowrap text-body transition-colors hover:bg-panel";
