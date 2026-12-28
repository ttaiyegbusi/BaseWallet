"use client";

import {
  type ReactNode,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
} from "react";

/** For a parent that decides when the panel is open. */
export interface DropdownControl {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

const SIDES = { left: "left-0", right: "right-0", parent: "" };

interface DropdownProps {
  /** What the button shows. */
  trigger: ReactNode;
  /** Needed when the button has no text of its own. */
  label?: string;
  triggerClassName: string;
  panelClassName: string;
  /**
   * The side of the button that the panel lines up with. With "parent", the
   * panel places itself in the nearest positioned element around the button.
   */
  align?: "left" | "right" | "parent";
  className?: string;
  /** Leave it out and the dropdown looks after itself. */
  control?: DropdownControl;
  children: (close: () => void) => ReactNode;
}

/**
 * A button that opens a panel below it. Escape, a click elsewhere
 * or moving on with Tab closes it. Whatever has data-autofocus in the panel
 * gets the focus.
 */
export function Dropdown({
  trigger,
  label,
  triggerClassName,
  panelClassName,
  align = "right",
  className = "",
  control,
  children,
}: DropdownProps) {
  const [isOpenAlone, setIsOpenAlone] = useState(false);
  const isOpen = control ? control.isOpen : isOpenAlone;
  const setIsOpen = control ? control.onOpenChange : setIsOpenAlone;
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const close = () => setIsOpen(false);
  const closeFromPage = useEffectEvent(close);

  useEffect(() => {
    if (!isOpen) return;
    const trigger = triggerRef.current;
    const panel = panelRef.current;
    panel
      ?.querySelector<HTMLElement>("[data-autofocus]")
      ?.focus({ preventScroll: true });
    panel?.scrollIntoView({ block: "nearest", behavior: "smooth" });

    function handlePointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) closeFromPage();
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      closeFromPage();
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
      className={`${align === "parent" ? "" : "relative"} ${className}`}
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
          ref={panelRef}
          id={panelId}
          // The empty strip keeps it off the edge when the page scrolls to it.
          className={`absolute top-full ${SIDES[align]} z-40 mt-2 scroll-my-4 rounded-[20px] bg-white shadow-pill transition duration-150 after:pointer-events-none after:absolute after:top-full after:h-4 after:w-px starting:-translate-y-1 starting:opacity-0 ${panelClassName}`}
        >
          {children(close)}
        </div>
      )}
    </div>
  );
}
