"use client";

import { Earth, Nfc } from "lucide-react";
import { type ReactNode, useId, useState } from "react";
import { Panel, panelCard } from "@/components/panel";
import { formatNaira } from "@/lib/format-naira";

function Badge({ color, children }: { color: string; children: ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className={`flex size-4 items-center justify-center rounded-[5px] text-white ${color}`}
    >
      {children}
    </span>
  );
}

const METHODS = [
  {
    id: "apexpay",
    name: "Pay via Apexpay",
    icon: (
      <Badge color="bg-[#f08c2e]">
        <Nfc className="size-3 -rotate-45" />
      </Badge>
    ),
  },
  {
    id: "online",
    name: "Pay Online",
    icon: <Earth aria-hidden="true" className="size-4 text-body" />,
  },
  {
    id: "basewallet",
    name: "Pay via Basewallet",
    icon: (
      <Badge color="bg-brand">
        <span className="text-[10px] font-bold">B</span>
      </Badge>
    ),
  },
];

export function PaymentMethod({ total }: { total: number }) {
  const groupName = useId();
  const [method, setMethod] = useState<string | null>(null);
  const [showNote, setShowNote] = useState(false);

  return (
    <Panel title="Payment Method">
      <div className="flex flex-col gap-[3px]">
        {METHODS.map(({ id, name, icon }, index) => (
          <div key={id} className={panelCard}>
            <label className="flex h-10 cursor-pointer items-center gap-2 px-3 text-body">
              {icon}
              <span className="flex-1">{name}</span>
              <input
                type="radio"
                name={groupName}
                checked={method === id}
                onChange={() => setMethod(id)}
                className="size-4 cursor-pointer appearance-none rounded-full border border-line-strong bg-white transition-[border-width] checked:border-[5px] checked:border-brand"
              />
            </label>
            {index === METHODS.length - 1 && (
              <div className="px-3 pb-3">
                {/* Placeholder: start the chosen checkout from a server route. */}
                <button
                  type="button"
                  disabled={method === null}
                  onClick={() => setShowNote(true)}
                  className="h-11 w-full rounded-full bg-brand text-[13px] font-medium text-white transition-colors disabled:bg-[#a1a7af]"
                >
                  Pay {formatNaira(total)}
                </button>
                <p role="status" className="text-[13px] text-danger-text">
                  {showNote && (
                    <span className="block pt-2">
                      Checkout isn&apos;t connected yet. Nothing has been booked
                      or charged.
                    </span>
                  )}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </Panel>
  );
}
