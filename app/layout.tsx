import type { Metadata } from "next";
import { Suspense } from "react";
import { DM_Sans, Newsreader } from "next/font/google";
import SiteHeader from "./components/site-header";
import Providers from "./providers";
import "./globals.css";

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Dresswell",
  description: "Discover your personal style with Dresswell.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <Suspense
            fallback={
              <div
                className="h-[76px] border-b border-charcoal/10 bg-ivory"
                aria-hidden="true"
              />
            }
          >
            <SiteHeader />
          </Suspense>

          {children}
        </Providers>
      </body>
    </html>
  );
}
