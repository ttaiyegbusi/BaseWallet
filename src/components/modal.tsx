"use client";

import { type LucideIcon, X } from "lucide-react";
import { type ReactNode, useEffect, useId, useRef } from "react";

interface DialogProps {
  titleId: string;
  onClose: () => void;
  className: string;
  children: ReactNode;
}

/** Only the box, for a modal with a look of its own. */
export function Dialog({ titleId, onClose, className, children }: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<Element | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    openerRef.current ??= document.activeElement;
    if (dialog && !dialog.open) dialog.showModal();
    // The browser would otherwise start on the close button.
    dialog?.querySelector<HTMLElement>("[data-start-focus]")?.focus();
    // Go back to the button that opened it, for people using a keyboard.
    return () => {
      const opener = openerRef.current;
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      className={`m-auto max-w-[calc(100vw-24px)] rounded-3xl text-ink shadow-[0_24px_60px_rgb(0_0_0/0.25)] ${className}`}
    >
      {children}
    </dialog>
  );
}

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** Opens as soon as it is rendered. Render it only while it should be open. */
export function Modal({ title, onClose, children }: ModalProps) {
  const titleId = useId();
  return (
    <Dialog
      titleId={titleId}
      onClose={onClose}
      className="w-[540px] bg-white backdrop:bg-[rgb(15_30_50/0.45)]"
    >
      <div className="flex items-center justify-between px-6 pt-5 pb-1.5">
        <h2 id={titleId} className="text-xl font-semibold">
          {title}
        </h2>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="flex size-9 items-center justify-center rounded-full bg-panel"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      </div>
      {children}
    </Dialog>
  );
}

const ICON_TONES = {
  brand: "bg-brand-soft text-brand",
  // Filled in, with the exclamation mark cut out.
  danger: "bg-danger-soft text-danger-soft [&>svg]:fill-danger",
  done: "bg-done-soft text-done",
};

interface ActionModalProps {
  title: string;
  description: string;
  Icon: LucideIcon;
  tone?: keyof typeof ICON_TONES;
  onClose: () => void;
  /** The buttons. They stay in view while the rest scrolls. */
  footer: ReactNode;
  children?: ReactNode;
}

/** A modal for one task, with an icon above the title. Opens like Modal. */
export function ActionModal({
  title,
  description,
  Icon,
  tone = "brand",
  onClose,
  footer,
  children,
}: ActionModalProps) {
  const titleId = useId();
  return (
    <Dialog
      titleId={titleId}
      onClose={onClose}
      className="max-h-[calc(100dvh-24px)] w-[456px] flex-col bg-white text-sm backdrop:bg-black/45 backdrop:backdrop-blur-[5px] open:flex"
    >
      <div className="flex shrink-0 justify-end border-b border-line px-3.5 py-2">
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="flex size-9 items-center justify-center rounded-full text-body"
        >
          <X aria-hidden="true" className="size-5" />
        </button>
      </div>
      <div className="min-h-0 overflow-y-auto p-5">
        <span
          className={`flex size-[70px] items-center justify-center rounded-full ${ICON_TONES[tone]}`}
        >
          <Icon aria-hidden="true" className="size-8" />
        </span>
        <h2 id={titleId} className="mt-4 text-lg font-semibold">
          {title}
        </h2>
        <p className="mt-1 text-[13px] text-body">{description}</p>
        {children}
      </div>
      <div className="flex shrink-0 gap-3 border-t border-line px-5 py-4 font-medium">
        {footer}
      </div>
    </Dialog>
  );
}

const modalButton = "h-10 min-w-0 flex-1 rounded-full px-3";
export const modalPrimaryButton = `${modalButton} bg-brand text-white transition-colors disabled:bg-[#a1a7af]`;
export const modalSecondaryButton = `${modalButton} border border-line-strong text-body`;
