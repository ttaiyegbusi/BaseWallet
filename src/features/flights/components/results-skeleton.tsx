import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { Panel, panelCard } from "@/components/panel";
import { isMonth } from "../time";
import { tripType } from "../search";
import type { FlightSearch } from "../types";
import { ARROW } from "./date-strip";

/**
 * Grey shapes in place of the results. Each part has the size of the real one,
 * so nothing jumps when the flights arrive. Change them together.
 */

const DATES = 5;
const SORTS = 4;
const CLOSED_CARDS = 8;

/** One grey shape. On the grey panels it is white. */
function Shape({ className }: { className: string }) {
  return <span className={`block shrink-0 rounded-[5px] ${className}`} />;
}

const grey = "bg-panel-line";

function SkeletonPanel({ children }: { children: ReactNode }) {
  return (
    <Panel
      title={<Shape className="h-3.5 w-16 bg-white" />}
      note={<Shape className="size-4 bg-white" />}
    >
      <div className={`${panelCard} px-3 py-2`}>{children}</div>
    </Panel>
  );
}

interface OptionsProps {
  count: number;
  /** Each has a second line, such as its lowest fare. */
  noted?: boolean;
}

function Options({ count, noted }: OptionsProps) {
  return Array.from({ length: count }, (_, index) => (
    <div
      key={index}
      className={`flex items-center justify-between ${noted ? "h-[48.5px]" : "h-[30.5px]"}`}
    >
      <div className="flex flex-col gap-1.5">
        <Shape className={`h-3.5 w-14 ${grey}`} />
        {noted && <Shape className={`h-3 w-24 ${grey}`} />}
      </div>
      <Shape className={`size-4 ${grey}`} />
    </div>
  ));
}

function Slider() {
  return (
    <div className="flex h-[48.5px] flex-col justify-center gap-3">
      <div className="flex justify-between">
        <Shape className={`h-3.5 w-14 ${grey}`} />
        <Shape className={`h-3.5 w-20 ${grey}`} />
      </div>
      <Shape className={`h-1.5 w-full ${grey}`} />
    </div>
  );
}

function FiltersSkeleton({ hasReturn }: { hasReturn: boolean }) {
  return (
    <div className="flex flex-col gap-2">
      <SkeletonPanel>
        <div className="flex h-[124px] flex-col justify-between py-1">
          <div className="flex flex-col gap-1">
            <Shape className={`h-3.5 w-4/5 ${grey}`} />
            <Shape className={`h-3.5 w-11/12 ${grey}`} />
            <Shape className={`h-3.5 w-2/3 ${grey}`} />
          </div>
          <Shape className={`h-7 w-full rounded-full ${grey}`} />
        </div>
      </SkeletonPanel>
      <SkeletonPanel>
        <Options count={3} noted />
      </SkeletonPanel>
      <SkeletonPanel>
        <Options count={2} />
      </SkeletonPanel>
      <SkeletonPanel>
        <Options count={3} />
      </SkeletonPanel>
      <SkeletonPanel>
        <Options count={4} />
      </SkeletonPanel>
      <SkeletonPanel>
        <Slider />
        {hasReturn && <Slider />}
      </SkeletonPanel>
      <SkeletonPanel>
        <Slider />
      </SkeletonPanel>
      <SkeletonPanel>
        <Slider />
      </SkeletonPanel>
      <SkeletonPanel>
        <Options count={4} noted />
        <Shape className={`mx-auto my-[5px] h-3.5 w-32 ${grey}`} />
      </SkeletonPanel>
      <SkeletonPanel>
        <Options count={9} noted />
      </SkeletonPanel>
    </div>
  );
}

function EndSkeleton({ className = "" }: { className?: string }) {
  return (
    <div className={`flex w-20 flex-col gap-1.5 ${className}`}>
      <Shape className={`h-[18px] w-10 ${grey}`} />
      <Shape className={`h-4 w-14 ${grey}`} />
      <Shape className={`h-3.5 w-full ${grey}`} />
    </div>
  );
}

function JourneySkeleton() {
  return (
    <div className="flex h-[68.5px] items-center justify-between gap-3 sm:gap-6">
      <EndSkeleton />
      <div className="flex max-w-[300px] min-w-0 flex-1 flex-col gap-2">
        <div className="flex justify-between">
          <Shape className={`size-3.5 ${grey}`} />
          <Shape className={`h-3.5 w-16 ${grey}`} />
          <Shape className={`size-3.5 ${grey}`} />
        </div>
        <Shape className={`h-0.5 w-full ${grey}`} />
        <div className="flex justify-between">
          <Shape className={`h-3.5 w-6 ${grey}`} />
          <Shape className={`h-3.5 w-12 ${grey}`} />
          <Shape className={`h-3.5 w-6 ${grey}`} />
        </div>
      </div>
      <EndSkeleton className="items-end" />
    </div>
  );
}

/** The details that start open on the first card, for a trip with one stop. */
function DetailsSkeleton() {
  return (
    <div className={`${panelCard} mt-0.5 flex flex-col gap-[25px] p-3`}>
      <Shape className={`h-4 w-20 ${grey}`} />
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="flex gap-3">
          <Shape className={`size-4 rounded-full ${grey}`} />
          <div className="flex flex-1 flex-col gap-2.5">
            <Shape className={`h-3.5 w-28 ${grey}`} />
            <Shape className={`h-3.5 w-48 ${grey}`} />
            <Shape className={`h-3.5 w-20 ${grey}`} />
            {index < 3 && (
              <Shape className={`h-[62px] w-full rounded-xl ${grey}`} />
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

interface CardSkeletonProps {
  journeys: number;
  isOpen?: boolean;
}

function CardSkeleton({ journeys, isOpen }: CardSkeletonProps) {
  return (
    <div className="rounded-2xl border border-panel-line bg-panel p-0.5">
      <div className="flex h-[34px] items-center justify-between px-3">
        <Shape className="h-3.5 w-24 bg-white" />
        <div className="flex items-center gap-1.5">
          <Shape className="h-3.5 w-6 bg-white" />
          <Shape className="h-3.5 w-6 bg-white" />
          <span className="mx-1.5 h-3 w-px bg-line-strong" />
          <Shape className="h-3.5 w-24 bg-white" />
        </div>
      </div>
      <div
        className={`${panelCard} flex items-center gap-3 px-3 py-2.5 sm:gap-9`}
      >
        <Shape className={`size-9 ${grey}`} />
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          {Array.from({ length: journeys }, (_, index) => (
            <JourneySkeleton key={index} />
          ))}
        </div>
      </div>
      {isOpen && <DetailsSkeleton />}
      <div className="flex h-[34px] items-center justify-center">
        <Shape className="h-3.5 w-32 bg-white" />
      </div>
    </div>
  );
}

const topCard =
  "flex overflow-hidden rounded-2xl bg-white shadow-[0_1px_3px_rgb(15_19_31/0.06)]";

export function ResultsSkeleton({ search }: { search: FlightSearch | null }) {
  const type = search && tripType(search);
  const journeys = search && type === "multi-city" ? search.flights.length : 1;
  const picksDay = search?.flights.some(({ date }) => isMonth(date));

  return (
    <div aria-hidden="true" className="relative">
      {/* The results say here which day was picked. */}
      {picksDay && <div className="mt-3 h-[39.5px] rounded-2xl bg-panel" />}
      <div className="mt-3 flex flex-col gap-3 lg:flex-row lg:items-start lg:gap-10">
        <div className="flex h-11 items-center justify-center rounded-2xl bg-white lg:hidden">
          <Shape className={`h-3.5 w-24 ${grey}`} />
        </div>
        <div className="w-[259px] shrink-0 max-lg:hidden">
          <FiltersSkeleton hasReturn={type === "return"} />
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="relative">
            <span className={`${ARROW} -left-3 text-muted max-lg:left-0`}>
              <ChevronLeft className="size-3.5" />
            </span>
            <span className={`${ARROW} -right-3 text-muted max-lg:right-0`}>
              <ChevronRight className="size-3.5" />
            </span>
            <div className={`${topCard} max-lg:px-5`}>
              {Array.from({ length: DATES }, (_, index) => (
                <div
                  key={index}
                  className="flex h-[66px] min-w-[116px] flex-1 flex-col items-center justify-center gap-1.5 border-line not-last:border-r"
                >
                  <Shape className={`h-4 w-20 ${grey}`} />
                  <Shape className={`h-3.5 w-14 ${grey}`} />
                </div>
              ))}
            </div>
          </div>
          <div className={`${topCard} relative`}>
            <ChevronDown className="absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted" />
            {Array.from({ length: SORTS }, (_, index) => (
              <div
                key={index}
                className="flex h-[56.5px] min-w-[110px] flex-1 flex-col justify-center gap-1.5 px-3"
              >
                <Shape className={`h-4 w-14 ${grey}`} />
                <Shape className={`h-3.5 w-24 ${grey}`} />
              </div>
            ))}
          </div>
          {/* The search starts with a filter on, and the results say so here. */}
          {search && search.checkedBags > 0 && (
            <div className="flex h-[19.5px] items-center justify-between px-3">
              <Shape className="h-3.5 w-24 bg-line" />
              <Shape className="h-3.5 w-16 bg-line" />
            </div>
          )}
          <CardSkeleton journeys={journeys} isOpen />
          {Array.from({ length: CLOSED_CARDS }, (_, index) => (
            <CardSkeleton key={index} journeys={journeys} />
          ))}
        </div>
      </div>
      {/* One soft light passes over all the shapes together. */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="h-full animate-shimmer bg-linear-to-r from-transparent via-white/75 to-transparent motion-reduce:hidden" />
      </div>
    </div>
  );
}
