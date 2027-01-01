import type { Metadata } from "next";
import { Inter, Reddit_Sans } from "next/font/google";
import { BookingDraftProvider } from "@/features/booking/draft-provider";
import { SKY_SCRIPT } from "@/features/sky/time-of-day";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
  axes: ["opsz"],
});

/** For the large headings on the home page. */
const redditSans = Reddit_Sans({
  variable: "--font-reddit-sans",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: { default: "Basewallet", template: "%s | Basewallet" },
  description: "Book flights and manage your trips.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // The script below names the sky here before the page is hydrated.
      suppressHydrationWarning
      className={`${inter.variable} ${redditSans.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: SKY_SCRIPT }} />
      </head>
      <body className="min-h-dvh font-sans">
        <BookingDraftProvider>{children}</BookingDraftProvider>
      </body>
    </html>
  );
}
