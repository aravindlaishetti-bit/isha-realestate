import { HeroSection } from "@/components/home/HeroSection";
import { FeaturedPropertiesSection } from "@/components/home/FeaturedPropertiesSection";
import { BuySellSection } from "@/components/home/BuySellSection";
import { ClearTitleIntroSection } from "@/components/home/ClearTitleIntroSection";
import { ServicesOverviewSection } from "@/components/home/ServicesOverviewSection";
import { LocationHighlightsSection } from "@/components/home/LocationHighlightsSection";
import { SiteVisitSection } from "@/components/home/SiteVisitSection";
import { ContactCtaSection } from "@/components/home/ContactCtaSection";
import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    title: "ISHA REALESTATE | Explore Properties. Find Your Place.",
    description:
      "Property buying and selling assistance, verified land listings, and site visit coordination in Hyderabad, Telangana.",
    url: "/",
  },
};

export default function HomePage() {
  return (
    <main>
      <HeroSection />
      <FeaturedPropertiesSection />
      <BuySellSection />
      <ClearTitleIntroSection />
      <ServicesOverviewSection />
      <LocationHighlightsSection />
      <SiteVisitSection />
      <ContactCtaSection />
    </main>
  );
}


