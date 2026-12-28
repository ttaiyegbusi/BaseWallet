import type { ComponentProps } from "react";
import { SiteHeader } from "./site-header";

interface BookingLoadingProps extends ComponentProps<typeof SiteHeader> {
  message?: string;
}

/** Shown while a booking step loads. Takes the same header as the step. */
export function BookingLoading({
  message = "Loading your booking…",
  ...header
}: BookingLoadingProps) {
  return (
    <>
      <SiteHeader {...header} />
      <p role="status" className="py-24 text-center text-body">
        {message}
      </p>
    </>
  );
}
