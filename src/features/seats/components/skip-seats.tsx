import { useState } from "react";
import { stepRowButton } from "@/components/booking-header";
import { Modal } from "@/components/modal";
import { StepLink } from "@/features/booking/steps/step-link";

interface SkipSeatsProps {
  href: string;
  chosenCount: number;
  /** Lets go of the seats already chosen. */
  onSkip: () => void;
}

/** Goes to Review and Pay without seats. Asks first if any would be lost. */
export function SkipSeats({ href, chosenCount, onSkip }: SkipSeatsProps) {
  const [isAsking, setIsAsking] = useState(false);

  if (chosenCount === 0) {
    return (
      <StepLink href={href} className={stepRowButton}>
        Skip
      </StepLink>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsAsking(true)}
        className={stepRowButton}
      >
        Skip
      </button>
      {isAsking && (
        <Modal title="Skip choosing seats?" onClose={() => setIsAsking(false)}>
          <p className="px-6 pt-1 text-body">
            {chosenCount === 1
              ? "The seat you've chosen won't be saved."
              : `The ${chosenCount} seats you've chosen won't be saved.`}
          </p>
          <div className="flex gap-2.5 px-6 pt-5 pb-5.5 text-sm font-medium">
            <button
              type="button"
              onClick={() => setIsAsking(false)}
              className="h-12 flex-1 rounded-full bg-brand text-white"
            >
              Keep choosing
            </button>
            <StepLink
              href={href}
              onClick={() => {
                setIsAsking(false);
                onSkip();
              }}
              className="flex h-12 flex-1 items-center justify-center rounded-full border border-line-strong"
            >
              Skip seats
            </StepLink>
          </div>
        </Modal>
      )}
    </>
  );
}
