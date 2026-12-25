import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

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

function Clouds() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-x-0 top-0 -z-10 hidden h-[330px] overflow-hidden md:block"
    >
      <svg
        viewBox="0 232 350 78"
        className="absolute top-[164px] left-0 h-[78px] w-[350px]"
      >
        <path
          fill="#fff"
          d="M0 237c40-10 95-8 126 25 38-7 82 0 91 26 45 5 90 9 130 15-90 0-180 6-347 6Z"
        />
        <path
          fill="#f6f9fe"
          d="M0 254c40-4 74 0 92 19 38-6 66 2 69 21 20 1 40 2 60 6-70-2-90 9-150 10-25 0-48-1-71-3Z"
        />
      </svg>
      <svg
        viewBox="1120 144 296 79"
        className="absolute top-[76px] right-0 h-[79px] w-[296px]"
      >
        <path
          fill="#fff"
          d="M1160 221c18-5 32-9 47-11 6-32 50-45 78-20 10-28 28-46 46-46 16 0 28 7 35 16 18-3 32 5 29 17 6-14 12-21 21-25v71h-256Z"
        />
        <path
          fill="#f6f9fe"
          d="M1228 223c4-22 26-31 46-24 28-22 74-30 96-8 14-9 30-11 46-7v39Z"
        />
        <ellipse cx="1131" cy="221.5" rx="11" ry="1.5" fill="#fff" />
      </svg>
    </div>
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
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-[330px] rounded-t-[40px] bg-linear-to-b from-[#afd4fa] from-10% via-[#dcebfc] via-60% to-canvas"
      />
      <Clouds />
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
