"use client";

import type { ReactNode } from "react";
import { Panel, panelCard } from "@/components/panel";
import type { Offer } from "@/features/flights/types";
import { formatNaira } from "@/lib/format-naira";
import { useBookingDraft } from "../draft-provider";
import { priceLines, tripTotal } from "../price";

/** For example "6 Travellers · Round Trip". */
export function useTripNote(): string {
  const count = useBookingDraft().draft.travellers.length;
  return `${count} ${count === 1 ? "Traveller" : "Travellers"} · Round Trip`;
}

interface PriceOverviewProps {
  offer: Offer;
  /** Left out until seats are chosen. */
  seatFee?: number;
  /** The button that moves to the next step. */
  children?: ReactNode;
}

export function PriceOverview({
  offer,
  seatFee,
  children,
}: PriceOverviewProps) {
  const count = useBookingDraft().draft.travellers.length;
  const row = "flex min-h-[30px] items-center justify-between gap-3";

  return (
    <Panel title="Price Overview" note={useTripNote()}>
      <div className={`${panelCard} px-3 pt-[7px] pb-2.5`}>
        <dl>
          {priceLines(offer, count).map((line) => (
            <div key={line.name} className={row}>
              <dt className="text-body">
                {line.name}, {count} × {formatNaira(line.each)}
              </dt>
              <dd className="font-medium">{formatNaira(line.total)}</dd>
            </div>
          ))}
          {seatFee !== undefined && (
            <div className={row}>
              <dt className="text-body">Seat fee</dt>
              <dd className="font-medium">{formatNaira(seatFee)}</dd>
            </div>
          )}
          <div className={`${row} mt-1.5 border-t border-line pt-1.5`}>
            <dt className="text-body">Total payment</dt>
            <dd className="font-medium">
              {formatNaira(tripTotal(offer, count, seatFee))}
            </dd>
          </div>
        </dl>
        {children && <div className="mt-2">{children}</div>}
      </div>
    </Panel>
  );
}

/** The look of the main button in the price card. */
export const continueButton =
  "flex h-11 w-full items-center justify-center rounded-full bg-brand text-[13px] font-medium text-white";
