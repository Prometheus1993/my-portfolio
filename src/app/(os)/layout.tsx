import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";
import "../globals.css";

const sans = Geist({ subsets: ["latin"], variable: "--font-wos-sans" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-wos-mono" });

export const metadata: Metadata = {
  title: "Workspace OS (preview)",
  robots: { index: false, follow: false },
};

export default function OsRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body className="antialiased">
        {children}
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
