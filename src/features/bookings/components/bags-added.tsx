import Image from "next/image";
import {
  successBrandButton,
  successLightButton,
  SuccessModal,
} from "@/components/success-modal";

interface BagsAddedProps {
  onViewDetails: () => void;
  onClose: () => void;
}

/** Shown once extra bags are on the booking. */
export function BagsAdded({ onViewDetails, onClose }: BagsAddedProps) {
  return (
    <SuccessModal
      title="Bags Added"
      description="You have added new bags."
      onClose={onClose}
      picture={
        <>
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
        </>
      }
    >
      <button
        type="button"
        onClick={onViewDetails}
        className={successLightButton}
      >
        View details
      </button>
      <button
        type="button"
        data-start-focus
        onClick={onClose}
        className={successBrandButton}
      >
        Back to booking
      </button>
    </SuccessModal>
  );
}
