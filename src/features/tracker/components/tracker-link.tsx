"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";
import { moveToPage } from "@/features/trips/move";
import type { TrackedFlight } from "../types";

export const flightHref = ({ id }: TrackedFlight): string =>
  `/flight-tracker/${id}`;

/** A link to the tracker's search. From a flight, it plays the way back. */
export function TrackerLink(props: ComponentProps<typeof Link>) {
  const router = useRouter();
  return (
    <Link
      {...props}
      onNavigate={(event) => {
        props.onNavigate?.(event);
        if (!location.pathname.startsWith("/flight-tracker/")) return;
        event.preventDefault();
        moveToPage("to-start", () => router.push("/flight-tracker"));
      }}
    />
  );
}

type FlightLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  flight: TrackedFlight;
};

/** Opens a flight on the map, while the plane on the search page takes off. */
export function FlightLink({ flight, ...props }: FlightLinkProps) {
  const router = useRouter();
  const href = flightHref(flight);
  return (
    <Link
      {...props}
      href={href}
      onNavigate={(event) => {
        event.preventDefault();
        moveToPage("to-map", () => router.push(href));
      }}
    />
  );
}
