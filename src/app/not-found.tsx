import { SiteHeader } from "@/components/site-header";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-lg px-6 py-24 text-center">
        <h1 className="text-3xl font-extrabold">We can&apos;t find that</h1>
        <p className="mt-3 text-body">
          Check the booking reference in your confirmation email and try again.
        </p>
      </main>
    </>
  );
}
