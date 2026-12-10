import type { Metadata } from "next";
import { Geist, Geist_Mono, Oswald } from "next/font/google";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";
import "../globals.css";

const display = Oswald({ subsets: ["latin"], variable: "--font-wos-display", display: "swap" });
const sans = Geist({ subsets: ["latin"], variable: "--font-wos-sans" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-wos-mono" });

export const metadata: Metadata = {
  title: "Jesus O.Bulan | Software Development Portfolio",
  description: "Explore Jesus O.Bulan’s software projects, technical experience and Antwerp workspace.",
};

export default function OsRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${display.variable}`}>
      <body className="antialiased">
        {children}
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
