import { ChevronLeft, ChevronRight, Coffee, Toilet } from "lucide-react";
import { Fragment, type ReactNode } from "react";
import type { Facility } from "../types";

const FACILITIES: Record<Facility, { name: string; Icon: typeof Toilet }> = {
  toilet: { name: "Toilet", Icon: Toilet },
  galley: { name: "Galley", Icon: Coffee },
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
  hasExitDoors: boolean;
}

/** Toilets and galleys, with exit doors at each side. */
export function FacilityStrip({
  facilities,
  blockSizes,
  hasExitDoors,
}: FacilityStripProps) {
  return (
    <div className="relative my-2">
      {hasExitDoors && (
        <>
          <span className="absolute top-1/2 right-full mr-2 flex -translate-y-1/2 items-center text-[10px] font-semibold text-danger-text max-sm:sr-only">
            <ChevronLeft aria-hidden="true" className="size-3" />
            EXIT
          </span>
          <span
            aria-hidden="true"
            className="absolute top-1/2 left-full ml-2 flex -translate-y-1/2 items-center text-[10px] font-semibold text-danger-text max-sm:hidden"
          >
            EXIT
            <ChevronRight className="size-3" />
          </span>
        </>
      )}
      <CabinStrip
        blocks={facilities.map((facility, index) => {
          const style = { width: blockWidth(blockSizes[index]) };
          if (!facility) return <div key={index} style={style} />;
          const { name, Icon } = FACILITIES[facility];
          return (
            <div
              key={index}
              style={style}
              className="flex h-(--seat) items-center justify-center gap-1.5 rounded-[10px] border border-dashed border-line-strong text-xs text-body"
            >
              <Icon aria-hidden="true" className="size-4 shrink-0" />
              {name}
            </div>
          );
        })}
      />
    </div>
  );
}

/** The wall between two parts of the cabin. */
export function DividerStrip({ blockSizes }: { blockSizes: number[] }) {
  return (
    <div aria-hidden="true" className="my-5">
      <CabinStrip
        blocks={blockSizes.map((size, index) => (
          <div
            key={index}
            style={{ width: blockWidth(size) }}
            className="h-1 rounded-full bg-line-strong"
          />
        ))}
      />
    </div>
  );
}

/** Lines down both sides of the cabin, next to the rows beside the wing. */
export function WingMarkers({ showLabel }: { showLabel: boolean }) {
  return (
    <div aria-hidden="true" className="max-sm:hidden">
      <div className="absolute inset-y-0 right-full mr-3 flex w-3 justify-end border-r-3 border-line-strong">
        {showLabel && (
          <span className="mr-1 rotate-180 text-[10px] font-medium text-muted [writing-mode:vertical-rl]">
            WING
          </span>
        )}
      </div>
      <div className="absolute inset-y-0 left-full ml-3 flex w-3 border-l-3 border-line-strong">
        {showLabel && (
          <span className="ml-1 text-[10px] font-medium text-muted [writing-mode:vertical-rl]">
            WING
          </span>
        )}
      </div>
    </div>
  );
}
