import { Suspense } from "react";
import {
  SearchBox,
  SearchBoxFromAddress,
} from "@/features/search/components/search-box";

export default function HomePage() {
  return (
    <main className="home-page px-3 pt-16 md:pt-[106px]">
      <h1 className="text-center font-heading text-[44px] leading-[0.92] font-extrabold tracking-[-0.03em] text-title sm:text-[72px]">
        Where are you
        <br /> flying next?
      </h1>
      <p className="mt-4 mb-10 text-center text-base text-body sm:text-lg md:mb-[88px]">
        Find and book domestic or international flights to your preferred
        destination.
      </p>
      <Suspense fallback={<SearchBox />}>
        <SearchBoxFromAddress />
      </Suspense>
    </main>
  );
}
