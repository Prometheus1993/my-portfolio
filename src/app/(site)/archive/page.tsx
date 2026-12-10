import type { Metadata } from "next";
import HeroSection from "@/components/sections/HeroSection";
import SelectedWorkSection from "@/components/sections/SelectedWorkSection";
import CapabilitiesSection from "@/components/sections/CapabilitiesSection";
import AboutSummarySection from "@/components/sections/AboutSummarySection";
import ContactSection from "@/components/sections/ContactSection";

export const metadata: Metadata = {
  title: "Portfolio archive | Jesus O.Bulan",
  robots: { index: false, follow: true },
};

export default function PortfolioArchive() {
  return (
    <>
      <HeroSection />
      <SelectedWorkSection />
      <CapabilitiesSection />
      <AboutSummarySection />
      <ContactSection />
    </>
  );
}
