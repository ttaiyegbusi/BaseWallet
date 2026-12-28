import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { FlightResults } from "@/features/flights/components/flight-results";
import { getDateOffers } from "@/features/flights/data/get-offers";
import { readSearch, writeSearch } from "@/features/flights/search";

export const metadata: Metadata = { title: "Available flights" };

export default async function FlightsPage({
  searchParams,
}: PageProps<"/flights">) {
  const { q } = await searchParams;
  const search = typeof q === "string" ? readSearch(q) : null;
  if (!search) redirect("/");

  return (
    <>
      <SiteHeader account="sign-in" />
      <FlightResults
        key={writeSearch(search)}
        search={search}
        dates={await getDateOffers(search)}
      />
    </>
  );
}
