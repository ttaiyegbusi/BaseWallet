import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { FlightResults } from "@/features/flights/components/flight-results";
import {
  getCheapestDays,
  getDateOffers,
} from "@/features/flights/data/get-offers";
import { readFlexibleSearch, writeSearch } from "@/features/flights/search";

export const metadata: Metadata = { title: "Available flights" };

export default async function FlightsPage({
  searchParams,
}: PageProps<"/flights">) {
  const { q } = await searchParams;
  const asked = typeof q === "string" ? readFlexibleSearch(q) : null;
  const search = asked && (await getCheapestDays(asked));
  if (!search) redirect("/");

  return (
    <>
      <SiteHeader account="sign-in" />
      <FlightResults
        key={writeSearch(search)}
        search={search}
        asked={asked}
        dates={await getDateOffers(search)}
      />
    </>
  );
}
