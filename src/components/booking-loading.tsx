import type { ComponentProps } from "react";
import { SiteHeader } from "./site-header";

/** Shown while a booking step loads. Takes the same header as the step. */
export function BookingLoading(props: ComponentProps<typeof SiteHeader>) {
  return (
    <>
      <SiteHeader {...props} />
      <p role="status" className="py-24 text-center text-body">
        Loading your booking…
      </p>
    </>
  );
}
