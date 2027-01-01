"use client";

import { Check, Earth, LoaderCircle, Nfc } from "lucide-react";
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

/** How long the button waits, as if a payment provider were answering. */
const SAMPLE_WAIT_MS = 900;

interface PaymentMethodProps {
  total: number;
  isPaid: boolean;
  onPaid: () => void;
  onViewPass: () => void;
}

export function PaymentMethod({
  total,
  isPaid,
  onPaid,
  onViewPass,
}: PaymentMethodProps) {
  const groupName = useId();
  const [method, setMethod] = useState<string | null>(null);
  const [isPaying, setIsPaying] = useState(false);

  /** Placeholder: start the chosen checkout from a server route. */
  async function pay() {
    setIsPaying(true);
    await new Promise((resolve) => setTimeout(resolve, SAMPLE_WAIT_MS));
    setIsPaying(false);
    onPaid();
  }

  if (isPaid) {
    return (
      <Panel title="Payment">
        <div className={`${panelCard} p-3`}>
          <p className="flex items-center gap-2 font-medium">
            <span className="flex size-5 items-center justify-center rounded-full bg-done-soft text-done">
              <Check aria-hidden="true" className="size-3.5" />
            </span>
            Your boarding pass is ready
          </p>
          <button
            type="button"
            onClick={onViewPass}
            className="mt-3 h-11 w-full rounded-full bg-brand text-[13px] font-medium text-white"
          >
            View boarding pass
          </button>
          <p className="pt-2 text-[13px] text-body">
            Checkout isn&apos;t connected yet. Nothing has been booked or
            charged.
          </p>
        </div>
      </Panel>
    );
  }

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
                <button
                  type="button"
                  disabled={method === null || isPaying}
                  aria-busy={isPaying}
                  onClick={pay}
                  className="flex h-11 w-full items-center justify-center rounded-full bg-brand text-[13px] font-medium text-white transition-colors disabled:bg-[#a1a7af] aria-busy:bg-brand"
                >
                  {isPaying ? (
                    <>
                      <LoaderCircle
                        aria-hidden="true"
                        className="mr-2 size-4 animate-spin"
                      />
                      Paying
                    </>
                  ) : (
                    `Pay ${formatNaira(total)}`
                  )}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </Panel>
  );
}
