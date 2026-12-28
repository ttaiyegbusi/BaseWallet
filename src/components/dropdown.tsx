"use client";

import { type ReactNode, useEffect, useId, useRef, useState } from "react";

interface DropdownProps {
  /** What the button shows. */
  trigger: ReactNode;
  /** Needed when the button has no text of its own. */
  label?: string;
  triggerClassName: string;
  panelClassName: string;
  /** The side of the button that the panel lines up with. */
  align?: "left" | "right";
  className?: string;
  children: (close: () => void) => ReactNode;
}

/**
 * A button that opens a panel below it. Escape, a click elsewhere
 * or moving on with Tab closes it.
 */
export function Dropdown({
  trigger,
  label,
  triggerClassName,
  panelClassName,
  align = "right",
  className = "",
  children,
}: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const close = () => setIsOpen(false);

  useEffect(() => {
    if (!isOpen) return;
    const trigger = triggerRef.current;
    function handlePointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      trigger?.focus();
    }
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      // Whatever had focus in the panel went away with it.
      if (document.activeElement === document.body) {
        trigger?.focus({ preventScroll: true });
      }
    };
  }, [isOpen]);

  return (
    <div
      ref={rootRef}
      className={`relative ${className}`}
      onBlur={(event) => {
        const next = event.relatedTarget;
        if (next && !event.currentTarget.contains(next)) close();
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-label={label}
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
        onClick={() => setIsOpen(!isOpen)}
        className={triggerClassName}
      >
        {trigger}
      </button>
      {isOpen && (
        <div
          id={panelId}
          className={`absolute top-full ${align === "left" ? "left-0" : "right-0"} z-40 mt-2 rounded-[20px] bg-white shadow-pill transition duration-150 starting:-translate-y-1 starting:opacity-0 ${panelClassName}`}
        >
          {children(close)}
        </div>
      )}
    </div>
  );
}
