import { Backpack, Minus, Plus } from "lucide-react";
import { useState } from "react";
import {
  ActionModal,
  modalPrimaryButton,
  modalSecondaryButton,
} from "@/components/modal";
import { Panel, panelCard } from "@/components/panel";
import { Dot } from "@/features/flights/components/dot";
import { PersonIcon } from "@/features/seats/components/person-icon";
import { formatNaira } from "@/lib/format-naira";
import { bookingJourneys } from "../bookings";
import { bagPrices, countBags, MAX_EXTRA_BAGS } from "../changes";
import type { Booking, BookingFees } from "../types";
import { useBookingChanges } from "../use-booking-changes";
import { ActionDone } from "./action-done";
import { BagsAdded } from "./bags-added";
import { showPassengers } from "./trip-details";

const DEFAULT_BAG_KG = 23;

interface BagStepperProps {
  passenger: string;
  count: number;
  max: number;
  onChange: (count: number) => void;
}

function BagStepper({ passenger, count, max, onChange }: BagStepperProps) {
  const button =
    "flex size-8 items-center justify-center rounded-full bg-panel text-body disabled:text-[#b9bec9]";
  return (
    <div
      role="group"
      aria-label={`Extra bags for ${passenger}`}
      className="flex items-center gap-1"
    >
      <button
        type="button"
        aria-label="Remove a bag"
        disabled={count === 0}
        onClick={() => onChange(count - 1)}
        className={button}
      >
        <Minus aria-hidden="true" className="size-4" />
      </button>
      <span role="status" className="w-6 text-center font-medium">
        {count}
      </span>
      <button
        type="button"
        aria-label="Add a bag"
        disabled={count >= max}
        onClick={() => onChange(count + 1)}
        className={button}
      >
        <Plus aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}

interface AddBagsProps {
  booking: Booking;
  fees: BookingFees;
  onClose: () => void;
}

export function AddBags({ booking, fees, onClose }: AddBagsProps) {
  const { changes, saveChanges } = useBookingChanges(booking);
  const { passengers, checkedBag, payment } = booking;
  const isDue = payment.status === "due";
  // Bags that are paid for stay. On an unpaid booking they can still change.
  const [paidBags] = useState(() =>
    isDue ? passengers.map(() => 0) : changes.extraBags,
  );
  const [startBags] = useState(() =>
    isDue ? changes.extraBags : passengers.map(() => 0),
  );
  const [bags, setBags] = useState(startBags);
  const [isDone, setIsDone] = useState(false);

  const bagCount = countBags(bags);
  const prices = bagPrices(booking, fees, bagCount);
  const flightCount = bookingJourneys(booking).length;
  const flights = flightCount === 1 ? "this flight" : "both flights";
  const hasChanged = bags.some((count, index) => count !== startBags[index]);
  const kg = checkedBag?.kg ?? DEFAULT_BAG_KG;
  const lineName = `${bagCount} extra ${bagCount === 1 ? "bag" : "bags"} × ${flightCount} ${flightCount === 1 ? "flight" : "flights"}`;

  function save() {
    saveChanges({
      extraBags: bags.map((count, index) => count + paidBags[index]),
      bagFee: isDue ? prices.online : changes.bagFee + prices.online,
    });
    setIsDone(true);
  }

  if (isDone && bagCount > countBags(startBags)) {
    return (
      <BagsAdded
        onViewDetails={() => {
          onClose();
          showPassengers();
        }}
        onClose={onClose}
      />
    );
  }
  // Bags were taken off an unpaid booking, or moved to someone else.
  if (isDone) {
    return (
      <ActionDone
        title="Bags updated"
        description={`Your booking now has ${lineName}. The amount due has been updated.`}
        note="This is a preview. Checkout isn't connected yet, so nothing has been charged."
        onClose={onClose}
      />
    );
  }

  return (
    <ActionModal
      title="Add Bags"
      description={`Extra ${kg}kg bags for ${flights}. It's cheaper to add them now than at the airport.`}
      Icon={Backpack}
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className={modalSecondaryButton}
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!hasChanged}
            onClick={save}
            className={modalPrimaryButton}
          >
            {isDue ? "Update booking" : `Pay ${formatNaira(prices.online)}`}
          </button>
        </>
      }
    >
      <div className="mt-3 flex flex-col gap-3">
        <Panel title="Passengers">
          <ul className={`${panelCard} px-3 py-1`}>
            {passengers.map(({ id, fullName }, index) => {
              const held = (checkedBag?.count ?? 0) + paidBags[index];
              return (
                <li key={id} className="flex items-center gap-2 py-2">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-canvas">
                    <PersonIcon className="h-3" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{fullName}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      {held > 0 ? `${held} × ${kg}kg` : "No checked bag"}
                      <Dot />
                      Extra {kg}kg
                      <Dot />
                      {flights}
                    </p>
                  </div>
                  <BagStepper
                    passenger={fullName}
                    count={bags[index]}
                    max={MAX_EXTRA_BAGS - paidBags[index]}
                    onChange={(count) => setBags(bags.with(index, count))}
                  />
                </li>
              );
            })}
          </ul>
        </Panel>
        <Panel title="Payment Summary">
          <dl className={`${panelCard} px-3 py-1.5`}>
            <div className="flex justify-between gap-3 py-1.5">
              <dt className="text-body">{lineName} (Online)</dt>
              <dd className="font-medium">{formatNaira(prices.online)}</dd>
            </div>
            <div className="flex justify-between gap-3 py-1.5 text-muted">
              <dt>{lineName} (At Airport)</dt>
              <dd className={bagCount > 0 ? "line-through" : ""}>
                {formatNaira(prices.airport)}
              </dd>
            </div>
            <div className="mt-1.5 flex justify-between gap-3 border-t border-line pt-3 pb-1.5">
              <dt className="text-body">
                {isDue ? "Added to amount due" : "You pay"}
              </dt>
              <dd className="font-medium">{formatNaira(prices.online)}</dd>
            </div>
          </dl>
        </Panel>
      </div>
    </ActionModal>
  );
}
