import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Sky } from "./sky";

const STEPS = [
  "Available flights",
  "Flight details",
  "Passenger information",
  "Select Seat",
  "Review and Pay",
] as const;
type Step = (typeof STEPS)[number];

function stepHref(step: Step, bookingReference: string): string {
  const booking = `/booking/${bookingReference}`;
  switch (step) {
    case "Available flights":
      return "/flights";
    case "Flight details":
      return `${booking}/details`;
    case "Passenger information":
      return `${booking}/passengers`;
    case "Select Seat":
      return `${booking}/seats`;
    case "Review and Pay":
      return `${booking}/review`;
  }
}

/** The look shared by the buttons on either side of the steps. */
export const stepRowButton =
  "flex h-[35px] items-center gap-2 rounded-lg bg-white px-2 text-sm text-body";

/** Turn this into a link when the search page exists. */
export function BackToSearch() {
  return (
    <button
      type="button"
      disabled
      title="The search page isn't built yet"
      className={stepRowButton}
    >
      <ChevronLeft aria-hidden="true" className="size-4" />
      Back to search
    </button>
  );
}

interface StepsProps {
  current: Step;
  bookingReference?: string;
}

/** Finished steps are links back to them. */
function Steps({ current, bookingReference }: StepsProps) {
  const currentIndex = STEPS.indexOf(current);
  return (
    <ol
      aria-label="Booking steps"
      className="order-last flex h-[35px] w-full items-center justify-center gap-1.5 rounded-lg bg-white px-2 text-[13px] whitespace-nowrap text-body lg:order-none lg:w-auto"
    >
      {STEPS.map((step, index) => {
        const isCurrent = index === currentIndex;
        const isDone = index < currentIndex;
        const content = (
          <>
            <span
              className={`flex size-5 items-center justify-center rounded-full text-xs font-medium ${
                isCurrent
                  ? "bg-brand text-white"
                  : isDone
                    ? "bg-brand-soft text-brand-text"
                    : "border border-line text-ink"
              }`}
            >
              {index + 1}
            </span>
            <span
              className={
                isCurrent ? "font-medium text-ink" : "sr-only lg:not-sr-only"
              }
            >
              {step}
            </span>
          </>
        );
        return (
          <li
            key={step}
            aria-current={isCurrent ? "step" : undefined}
            className="flex items-center gap-1.5"
          >
            {isDone && bookingReference ? (
              <Link
                href={stepHref(step, bookingReference)}
                className="flex items-center gap-1.5 rounded-sm transition-colors hover:text-brand-text"
              >
                {content}
              </Link>
            ) : (
              content
            )}
            {index < STEPS.length - 1 && (
              <ChevronRight aria-hidden="true" className="size-3.5" />
            )}
          </li>
        );
      })}
    </ol>
  );
}

interface BookingHeaderProps {
  title: string;
  description: ReactNode;
  currentStep: Step;
  /** Missing until a flight is chosen. */
  bookingReference?: string;
  /** Shown to the left of the steps. */
  before?: ReactNode;
  /** Shown to the right of the steps. */
  after?: ReactNode;
}

/** The sky, page title and steps at the top of every booking page. */
export function BookingHeader({
  title,
  description,
  currentStep,
  bookingReference,
  before,
  after,
}: BookingHeaderProps) {
  return (
    <div className="relative isolate">
      <Sky />
      <div className="px-4 pt-[60px] text-center">
        <h1 className="text-[42px] leading-[50px] font-semibold tracking-[-0.01em] text-title">
          {title}
        </h1>
        <p className="mt-1.5 text-base text-body">{description}</p>
      </div>
      <div className="mx-auto mt-5 flex max-w-[985px] flex-wrap items-center justify-between gap-2 px-2">
        {/* Equal sides keep the steps in the true middle. */}
        <div className="flex flex-1 justify-start">{before}</div>
        <Steps current={currentStep} bookingReference={bookingReference} />
        <div className="flex flex-1 justify-end">{after}</div>
      </div>
    </div>
  );
}
