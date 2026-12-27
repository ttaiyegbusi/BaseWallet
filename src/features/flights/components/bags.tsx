import { Luggage } from "lucide-react";
import type { Offer } from "../types";
import { CabinBagIcon } from "./cabin-bag-icon";

interface BagsProps extends Pick<Offer, "cabinBagKg" | "checkedBag"> {
  /** Says how many checked bags there are, as in "2 × 23kg". */
  showCount?: boolean;
}

export function Bags({ cabinBagKg, checkedBag, showCount }: BagsProps) {
  return (
    <>
      <span className="flex items-center gap-1">
        <span className="sr-only">Cabin bag</span>
        {cabinBagKg}kg
        <CabinBagIcon className="size-4" />
      </span>
      {checkedBag && (
        <span className="flex items-center gap-1">
          <span className="sr-only">Checked bags</span>
          {showCount && `${checkedBag.count} × `}
          {checkedBag.kg}kg
          <Luggage aria-hidden="true" className="size-4" />
        </span>
      )}
    </>
  );
}
