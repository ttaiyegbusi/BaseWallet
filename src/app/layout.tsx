import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { BookingDraftProvider } from "@/features/booking/draft-provider";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
  axes: ["opsz"],
});

export const metadata: Metadata = {
  title: { default: "Basewallet", template: "%s | Basewallet" },
  description: "Book flights and manage your trips.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} antialiased`}>
      <body className="min-h-dvh font-sans">
        <BookingDraftProvider>{children}</BookingDraftProvider>
      </body>
    </html>
  );
}
