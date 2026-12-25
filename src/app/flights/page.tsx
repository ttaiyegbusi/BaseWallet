import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { FlightResults } from "@/features/flights/components/flight-results";
import { getDateOffers } from "@/features/flights/data/get-offers";
import { SEARCHED_DATE } from "@/features/flights/data/sample-offers";

export const metadata: Metadata = { title: "Available flights" };

export default async function FlightsPage() {
  return (
    <>
      <SiteHeader account="sign-in" />
      <FlightResults
        dates={await getDateOffers()}
        searchedDate={SEARCHED_DATE}
      />
    </>
  );
}
