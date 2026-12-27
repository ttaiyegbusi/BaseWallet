"use client";

import { X } from "lucide-react";
import { type ReactNode, useId } from "react";
import { Confetti } from "./confetti";
import { Dialog } from "./modal";

interface SuccessModalProps {
  title: string;
  description: string;
  /** Placed freely behind the text and buttons. */
  picture: ReactNode;
  onClose: () => void;
  /** The buttons. */
  children: ReactNode;
}

/** Celebrates something the user has finished. Opens like Modal. */
export function SuccessModal({
  title,
  description,
  picture,
  onClose,
  children,
}: SuccessModalProps) {
  const titleId = useId();
  return (
    <Dialog
      titleId={titleId}
      onClose={onClose}
      className="h-[304px] w-[456px] overflow-hidden bg-linear-to-b from-brand from-20% to-[#cfe4fd] text-sm backdrop:bg-black/45 backdrop:backdrop-blur-[5px] max-sm:h-[352px]"
    >
      {picture}
      <div className="relative flex h-full flex-col justify-between p-6 text-white">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id={titleId} className="text-2xl font-semibold">
              {title}
            </h2>
            <p className="mt-1.5">{description}</p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-ink"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>
        <div className="flex gap-1 max-sm:flex-col max-sm:items-start">
          {children}
        </div>
      </div>
      <Confetti />
    </Dialog>
  );
}

const button =
  "flex h-10 items-center rounded-full px-4 font-medium whitespace-nowrap";
export const successLightButton = `${button} bg-white text-brand-text`;
export const successBrandButton = `${button} bg-brand text-white`;
