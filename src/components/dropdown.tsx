"use client";

import { type ReactNode, useEffect, useId, useRef, useState } from "react";

interface DropdownProps {
  /** What the button shows. */
  trigger: ReactNode;
  /** Needed when the button has no text of its own. */
  label?: string;
  triggerClassName: string;
  panelClassName: string;
  children: (close: () => void) => ReactNode;
}

/**
 * A button that opens a panel below it, lined up on the right. Escape, a click
 * elsewhere or moving on with Tab closes it.
 */
export function Dropdown({
  trigger,
  label,
  triggerClassName,
  panelClassName,
  children,
}: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const close = () => setIsOpen(false);

  useEffect(() => {
    if (!isOpen) return;
    function handlePointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      triggerRef.current?.focus();
    }
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div
      ref={rootRef}
      className="relative"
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
          className={`absolute top-full right-0 z-40 mt-2 rounded-[20px] bg-white shadow-pill transition duration-150 starting:-translate-y-1 starting:opacity-0 ${panelClassName}`}
        >
          {children(close)}
        </div>
      )}
    </div>
  );
}
