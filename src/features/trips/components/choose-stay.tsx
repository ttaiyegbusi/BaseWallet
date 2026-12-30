"use client";

import { Check } from "lucide-react";
import { Modal } from "@/components/modal";
import { formatNaira } from "@/lib/format-naira";
import type { Stay } from "../types";

interface ChooseStayProps {
  city: string;
  stays: Stay[];
  chosen: string | null;
  onChoose: (stay: string | null) => void;
  onClose: () => void;
}

/** The pop-up with places to sleep. */
export function ChooseStay({
  city,
  stays,
  chosen,
  onChoose,
  onClose,
}: ChooseStayProps) {
  function choose(stay: string | null) {
    onChoose(stay);
    onClose();
  }

  return (
    <Modal title={`Stays in ${city}`} onClose={onClose}>
      <div className="px-6 pb-6 text-sm">
        <p className="text-body">
          Sample stays, to plan your costs with. You can&apos;t book them on
          Basewallet yet.
        </p>
        <ul className="mt-4 flex flex-col gap-2">
          {stays.map(({ name, note, perNight }) => {
            const isChosen = name === chosen;
            return (
              <li key={name}>
                <button
                  type="button"
                  aria-pressed={isChosen}
                  onClick={() => choose(name)}
                  className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-colors ${
                    isChosen
                      ? "border-brand bg-brand-faint"
                      : "border-line hover:bg-canvas"
                  }`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{name}</span>
                    <span className="mt-0.5 block text-[13px] text-body">
                      {note}
                    </span>
                    <span className="mt-1.5 block font-medium">
                      {formatNaira(perNight)}
                      <span className="font-normal text-muted">
                        {" "}
                        a night for each room
                      </span>
                    </span>
                  </span>
                  {isChosen && (
                    <Check
                      aria-hidden="true"
                      className="size-5 shrink-0 text-brand"
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
        {chosen && (
          <button
            type="button"
            onClick={() => choose(null)}
            className="mt-3 h-10 w-full rounded-full font-medium text-body transition-colors hover:bg-canvas"
          >
            Remove the stay
          </button>
        )}
      </div>
    </Modal>
  );
}
