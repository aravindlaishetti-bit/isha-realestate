import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { Container } from "@/components/ui/Container";
import {
  LandsExplorer,
  type InitialLandFilters,
} from "@/components/properties/LandsExplorer";
import { getPublishedProperties } from "@/lib/data/properties";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All Lands & Properties",
  description:
    "Browse published land and property listings from ISHA REALESTATE in Hyderabad, Telangana. Filter by location, budget, land type, and availability.",
  alternates: { canonical: "/lands" },
  openGraph: {
    title: "All Lands | ISHA REALESTATE",
    description:
      "Explore published land listings in Hyderabad and Telangana with search, budget, land type and availability filters.",
    url: "/lands",
  },
};

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstString(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v;
}

export default async function AllLandsPage({ searchParams }: Props) {
  const sp = await searchParams;
  const initialFilters: InitialLandFilters = {
    q: firstString(sp.q),
    location: firstString(sp.location),
    budget: firstString(sp.budget),
    type: firstString(sp.type),
    availability: firstString(sp.availability),
    sort: firstString(sp.sort),
    page: firstString(sp.page),
  };

  const { properties, unavailable, message } = await getPublishedProperties();

  return (
    <main>
      <PageHero
        eyebrow="All Lands"
        title={
          <>
            Explore every listed
            <span className="block italic text-gold">property &amp; land.</span>
          </>
        }
        description="Browse all published properties from ISHA REALESTATE. Use filters to narrow by location, budget, land type, and availability — then enquire directly on WhatsApp or book a site visit."
        image="/images/hyderabad-open-plots.jpg"
        imageAlt="Aerial view of open land parcels on the outskirts of Hyderabad, Telangana"
      />

      <section className="section-padding bg-white" aria-label="Published land listings">
        <Container>
          <LandsExplorer
            properties={properties}
            unavailable={unavailable}
            unavailableMessage={message}
            initialFilters={initialFilters}
            showAvailabilityFilter={true}
          />
        </Container>
      </section>
    </main>
  );
}
