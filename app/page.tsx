import { HeroSection } from "@/components/home/HeroSection";
import { MistRevealSection } from "@/components/home/MistRevealSection";
import { PropertyOverviewSection } from "@/components/home/PropertyOverviewSection";
import { LocationConnectivitySection } from "@/components/home/LocationConnectivitySection";
import { PropertyCollectionSection } from "@/components/home/PropertyCollectionSection";
import { SiteVisitSection } from "@/components/home/SiteVisitSection";
import { ClearTitleSection } from "@/components/home/ClearTitleSection";
import { AboutSection } from "@/components/home/AboutSection";
import { ClosingSection } from "@/components/home/ClosingSection";

export default function HomePage() {
  return (
    <main>
      <HeroSection />
      <MistRevealSection />
      <PropertyOverviewSection />
      <LocationConnectivitySection />
      <PropertyCollectionSection />
      <SiteVisitSection />
      <ClearTitleSection />
      <AboutSection />
      <ClosingSection />
    </main>
  );
}
