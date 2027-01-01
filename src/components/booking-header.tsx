import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { StepLink } from "@/features/booking/steps/step-link";
import {
  editSearchHref,
  readReference,
  resultsHref,
} from "@/features/flights/search";
import { PageHeader } from "./page-header";

const STEPS = [
  "Available flights",
  "Flight details",
  "Traveller information",
  "Select Seat",
  "Review and Pay",
] as const;
type Step = (typeof STEPS)[number];

function stepHref(step: Step, bookingReference: string): string {
  const booking = `/booking/${bookingReference}`;
  const search = readReference(bookingReference)?.search;
  switch (step) {
    case "Available flights":
      return search ? resultsHref(search) : "/";
    case "Flight details":
      return `${booking}/details`;
    case "Traveller information":
      return `${booking}/travellers`;
    case "Select Seat":
      return `${booking}/seats`;
    case "Review and Pay":
      return `${booking}/review`;
  }
}

/** The look shared by the buttons on either side of the steps. */
export const stepRowButton =
  "press flex h-[35px] items-center gap-2 rounded-lg bg-white px-2 text-sm text-body";

/** Opens the search page with this booking's search filled in. */
export function BackToSearch({
  bookingReference,
}: {
  bookingReference: string;
}) {
  const search = readReference(bookingReference)?.search;
  return (
    <Link
      href={search ? editSearchHref(search) : "/"}
      className={stepRowButton}
    >
      <ChevronLeft aria-hidden="true" className="size-4" />
      Back to search
    </Link>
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
      data-step="steps"
      className="order-last flex h-[35px] w-full items-center justify-center gap-1.5 rounded-lg bg-white px-2 text-[13px] whitespace-nowrap text-body lg:order-none lg:w-auto"
    >
      {STEPS.map((step, index) => {
        const isCurrent = index === currentIndex;
        const isDone = index < currentIndex;
        const content = (
          <>
            <span
              data-step={isCurrent ? "dot" : undefined}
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
              <StepLink
                href={stepHref(step, bookingReference)}
                className="flex items-center gap-1.5 rounded-sm transition-colors hover:text-brand-text"
              >
                {content}
              </StepLink>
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
  /** Lines the buttons up with a wider page, such as the seat map. */
  isWide?: boolean;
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
  isWide = false,
  before,
  after,
}: BookingHeaderProps) {
  return (
    <PageHeader title={title} description={description}>
      <div
        className={`mx-auto mt-5 flex flex-wrap items-center justify-between gap-2 px-2 ${isWide ? "max-w-[1083px]" : "max-w-[985px]"}`}
      >
        {/* Equal sides keep the steps in the true middle. */}
        <div className="flex flex-1 justify-start">{before}</div>
        <Steps current={currentStep} bookingReference={bookingReference} />
        <div className="flex flex-1 justify-end">{after}</div>
      </div>
    </PageHeader>
  );
}
