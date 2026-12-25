import { SiteHeader } from "@/components/site-header";

export default function Loading() {
  return (
    <>
      <SiteHeader />
      <p role="status" className="py-24 text-center text-body">
        Loading your booking…
      </p>
    </>
  );
}
