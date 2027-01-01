import Image from "next/image";
import {
  successBrandButton,
  successLightButton,
  SuccessModal,
} from "@/components/success-modal";
import { StepLink } from "@/features/booking/steps/step-link";
import { everyoneSeated } from "../format";
import type { SeatBooking } from "../types";

/** Where the user goes once their seats are confirmed. */
export interface AfterSeats {
  href: string;
  label: string;
  /** The part of a page that lists the seats. */
  seatsHref: string;
  /** Shown before confirming, when the chosen seats cost extra. */
  feeNote: string;
}

interface SeatsConfirmedProps {
  booking: SeatBooking;
  after: AfterSeats;
  onClose: () => void;
}

export function SeatsConfirmed({
  booking,
  after,
  onClose,
}: SeatsConfirmedProps) {
  return (
    <SuccessModal
      title="Seats Confirmed"
      description={everyoneSeated(booking)}
      onClose={onClose}
      picture={
        <Image
          src="/illustrations/chair.png"
          alt=""
          width={365}
          height={253}
          className="absolute top-[84px] left-[118px] w-[313px] max-sm:top-auto max-sm:right-2 max-sm:bottom-6 max-sm:left-auto"
        />
      }
    >
      <StepLink
        href={after.seatsHref}
        onClick={onClose}
        className={successLightButton}
      >
        View seat details
      </StepLink>
      <StepLink
        href={after.href}
        data-start-focus
        onClick={onClose}
        className={successBrandButton}
      >
        {after.label}
      </StepLink>
    </SuccessModal>
  );
}
