import {
  ChevronLeft,
  ChevronRight,
  Toilet as ToiletIcon,
  UtensilsCrossed as GalleyIcon,
} from "lucide-react";
import { Fragment, type ReactNode } from "react";
import type { Facility } from "../types";

export { GalleyIcon, ToiletIcon };

const FACILITIES: Record<Facility, { name: string; Icon: typeof ToiletIcon }> =
  {
    toilet: { name: "Lavatory", Icon: ToiletIcon },
    galley: { name: "Galley", Icon: GalleyIcon },
  };

/** Lays out blocks of seats across the cabin, with an aisle between each. */
export function CabinStrip({
  blocks,
  aisle,
}: {
  blocks: ReactNode[];
  aisle?: ReactNode;
}) {
  return (
    <div className="flex items-center">
      {blocks.map((block, index) => (
        <Fragment key={index}>
          {index > 0 && (
            <div className="w-(--aisle) text-center text-sm font-medium">
              {aisle}
            </div>
          )}
          {block}
        </Fragment>
      ))}
    </div>
  );
}

function blockWidth(seatCount: number): string {
  return `calc(${seatCount} * var(--seat) + ${seatCount - 1} * var(--seat-gap))`;
}

interface FacilityStripProps {
  facilities: (Facility | null)[];
  blockSizes: number[];
}

/** Toilets and galleys across the cabin. */
export function FacilityStrip({ facilities, blockSizes }: FacilityStripProps) {
  return (
    <CabinStrip
      blocks={facilities.map((facility, index) => {
        const style = { width: blockWidth(blockSizes[index]) };
        if (!facility) return <div key={index} style={style} />;
        const { name, Icon } = FACILITIES[facility];
        return (
          <div
            key={index}
            style={style}
            className="flex h-(--seat) items-center justify-center gap-1 rounded-[10px] border border-dashed border-line text-xs text-body"
          >
            <Icon aria-hidden="true" className="size-3.5 shrink-0 text-muted" />
            {name}
          </div>
        );
      })}
    />
  );
}

/** Points to the emergency exits at both ends of a row. */
export function ExitMarkers() {
  const marker =
    "absolute top-1/2 flex -translate-y-1/2 items-center gap-0.5 text-xs text-danger";
  return (
    <>
      <span className={`${marker} right-full mr-3 max-sm:sr-only`}>
        <ChevronLeft aria-hidden="true" className="size-3" />
        Exit
      </span>
      <span
        aria-hidden="true"
        className={`${marker} left-full ml-3 max-sm:hidden`}
      >
        Exit
        <ChevronRight className="size-3" />
      </span>
    </>
  );
}

/**
 * Lines down both sides of the cabin beside the wing. Goes in the first of
 * `rowCount` rows and reaches down to the last.
 */
export function WingMarkers({ rowCount }: { rowCount: number }) {
  const line = "absolute inset-y-[18px] w-1 bg-seat-taken";
  const label =
    "absolute top-1/2 -translate-y-1/2 text-xs text-body [writing-mode:vertical-rl]";
  return (
    <div
      aria-hidden="true"
      style={{ height: `${rowCount * 100}%` }}
      className="pointer-events-none absolute inset-x-0 top-0 max-sm:hidden"
    >
      <span className={`${line} right-full mr-[15px]`} />
      <span className={`${label} right-full mr-[23px] rotate-180`}>Wing</span>
      <span className={`${line} left-full ml-[15px]`} />
      <span className={`${label} left-full ml-[23px]`}>Wing</span>
    </div>
  );
}
