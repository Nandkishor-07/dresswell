
import type { Metadata } from "next";
import { DM_Sans, Newsreader } from "next/font/google";
import SiteHeader from "./components/site-header";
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
  title: {
    default: "Dresswell | Personal Style, Thoughtfully Curated",
    template: "%s | Dresswell",
  },
  description:
    "Discover your personal style, create coordinated outfits, and explore menswear through Dresswell.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${newsreader.variable} ${dmSans.variable}`}>
      <body>
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
