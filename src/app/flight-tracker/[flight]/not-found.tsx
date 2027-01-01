import Link from "next/link";
import { SiteHeader } from "@/components/site-header";

export default function FlightNotFound() {
  return (
    <>
      <SiteHeader section="Flight Tracker" />
      <main className="mx-auto max-w-lg px-6 py-24 text-center">
        <h1 className="text-3xl font-semibold">
          We can&apos;t find that flight
        </h1>
        <p className="mt-3 text-body">
          Check the flight number and the day it leaves, and search again.
        </p>
        <Link
          href="/flight-tracker"
          className="mx-auto mt-6 flex h-10 w-fit items-center rounded-full bg-brand px-5 text-sm font-medium text-white"
        >
          Find a flight
        </Link>
      </main>
    </>
  );
}
