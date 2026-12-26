import { X } from "lucide-react";
import Image from "next/image";
import { useId } from "react";
import { Confetti } from "@/components/confetti";
import { Dialog } from "@/components/modal";

interface BagsAddedProps {
  onViewDetails: () => void;
  onClose: () => void;
}

/** Shown once extra bags are on the booking. */
export function BagsAdded({ onViewDetails, onClose }: BagsAddedProps) {
  const titleId = useId();
  const button = "h-10 rounded-full px-4 font-medium whitespace-nowrap";

  return (
    <Dialog
      titleId={titleId}
      onClose={onClose}
      className="h-[304px] w-[456px] overflow-hidden bg-linear-to-b from-brand from-20% to-[#cfe4fd] text-sm backdrop:bg-black/45 backdrop:backdrop-blur-[5px] max-sm:h-[340px]"
    >
      <Image
        src="/illustrations/plane.png"
        alt=""
        width={250}
        height={123}
        className="absolute top-[117px] left-[52px] w-[217px] max-sm:top-[96px] max-sm:left-6 max-sm:w-[200px]"
      />
      <Image
        src="/illustrations/suitcase.png"
        alt=""
        width={184}
        height={265}
        className="absolute right-0 bottom-0 w-[160px]"
      />
      <div className="relative flex h-full flex-col justify-between p-6 text-white">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id={titleId} className="text-2xl font-semibold">
              Bags Added
            </h2>
            <p className="mt-1.5">You have added new bags.</p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-ink"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>
        <div className="flex gap-1 max-sm:flex-col max-sm:items-start">
          <button
            type="button"
            onClick={onViewDetails}
            className={`${button} bg-white text-brand-text`}
          >
            View details
          </button>
          <button
            type="button"
            data-start-focus
            onClick={onClose}
            className={`${button} bg-brand text-white`}
          >
            Back to booking
          </button>
        </div>
      </div>
      <Confetti />
    </Dialog>
  );
}
