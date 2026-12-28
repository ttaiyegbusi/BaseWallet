import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SiteHeader } from "@/components/site-header";
import { FlightResults } from "@/features/flights/components/flight-results";
import {
  LoadingPage,
  SearchLoader,
} from "@/features/flights/components/search-loader";
import {
  getCheapestDays,
  getDateOffers,
} from "@/features/flights/data/get-offers";
import { readFlexibleSearch, writeSearch } from "@/features/flights/search";

export const metadata: Metadata = { title: "Available flights" };

type SearchParams = Pick<PageProps<"/flights">, "searchParams">;

async function FoundFlights({ searchParams }: SearchParams) {
  const { q } = await searchParams;
  const asked = typeof q === "string" ? readFlexibleSearch(q) : null;
  const search = asked && (await getCheapestDays(asked));
  if (!search) redirect("/");

  return (
    <FlightResults
      key={writeSearch(search)}
      search={search}
      asked={asked}
      dates={await getDateOffers(search)}
    />
  );
}

export default function FlightsPage({ searchParams }: PageProps<"/flights">) {
  return (
    <>
      <SiteHeader />
      {/* Only until the address is read, which the page is built without. */}
      <Suspense fallback={<LoadingPage search={null} />}>
        <SearchLoader>
          <FoundFlights searchParams={searchParams} />
        </SearchLoader>
      </Suspense>
    </>
  );
}
