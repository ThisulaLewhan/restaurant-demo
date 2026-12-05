import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";
import { restaurantConfig } from "@/data/restaurant";

const cormorant = Cormorant_Garamond({
  // Variable font: one file per style covers every weight in use.
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "The Terrace",
  description: restaurantConfig.brand.shortDescription,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${dmSans.variable} dark scroll-smooth`}
    >
      <body className="min-h-screen bg-[#101010] text-[#F5F0EC] font-sans antialiased selection:bg-[#B32632]/40 selection:text-[#F5F0EC]">
        {children}
      </body>
    </html>
  );
}
