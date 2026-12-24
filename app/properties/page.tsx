import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PropertyCard } from "@/components/ui/PropertyCard";
import { properties } from "@/lib/properties";
import { buildWhatsAppLink, WHATSAPP_MESSAGES } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Explore Properties",
  description:
    "Explore property opportunities with ISHA REALESTATE in Hyderabad, Telangana. Contact us for the latest availability, details, and site visits.",
  alternates: { canonical: "/properties" },
  openGraph: {
    title: "Explore Properties | ISHA REALESTATE",
    description:
      "Discover property opportunities with personal guidance from ISHA REALESTATE.",
    url: "/properties",
  },
};

export default function PropertiesPage() {
  const available = properties.filter((p) => p.status !== "sold");

  return (
    <main>
      <PageHero
        eyebrow="Explore Properties"
        title={
          <>
            Find the place
            <span className="block italic text-white/85">that feels right.</span>
          </>
        }
        description="Discover property opportunities with personal guidance from ISHA REALESTATE. Reach out for current availability and details."
        image="/images/andhra-agricultural-fields.jpg"
        imageAlt="Aerial view of lush green agricultural fields and a winding path in Andhra Pradesh, India — illustrative agricultural land"
      />

      <section className="section-padding bg-white">
        <Container>
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-14">
              <SectionHeading
                eyebrow="The Collection"
                heading={
                  <>
                    Available
                    <span className="italic text-charcoal/80"> opportunities.</span>
                  </>
                }
                description="Genuine listings with verified details will appear here. Contact us for the latest property updates."
                className="max-w-2xl"
              />
              <p className="text-[0.75rem] tracking-[0.12em] uppercase text-charcoal/65 md:pb-2">
                {available.length} {available.length === 1 ? "Property" : "Properties"}
              </p>
            </div>
          </Reveal>

          {available.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8">
              {available.map((property, i) => (
                <Reveal key={property.slug} delay={i * 0.06}>
                  <PropertyCard property={property} />
                </Reveal>
              ))}
            </div>
          ) : (
            <Reveal>
              <div className="relative border border-line bg-white px-6 py-16 sm:px-12 sm:py-24 text-center overflow-hidden">
                <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-16 bg-purple/30" />
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-px h-16 bg-purple/30" />
                </div>
                <p className="eyebrow-purple mb-6 flex items-center justify-center gap-3">
                  <span className="inline-block h-px w-8 bg-purple" aria-hidden="true" />
                  Coming Soon
                  <span className="inline-block h-px w-8 bg-purple" aria-hidden="true" />
                </p>
                <h2 className="font-serif-display text-3xl sm:text-4xl md:text-5xl leading-[1.1] tracking-[-0.02em] text-charcoal max-w-2xl mx-auto">
                  New property opportunities
                  <span className="block italic text-charcoal/75">are on the way.</span>
                </h2>
                <p className="mt-6 text-[1rem] leading-[1.9] text-charcoal/65 max-w-xl mx-auto">
                  We are carefully curating property listings to share with you.
                  In the meantime, contact ISHA REALESTATE for current property
                  updates, availability, and details in Hyderabad.
                </p>
                <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
                  <a
                    href={buildWhatsAppLink(WHATSAPP_MESSAGES.general)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary"
                  >
                    Get Property Updates
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                  <Link href="/site-visit" className="btn-outline">
                    Book a Site Visit
                  </Link>
                </div>
                <p className="mt-8 text-[0.72rem] tracking-[0.04em] text-charcoal/50">
                  Only genuine listings with verified details will be published here.
                </p>
              </div>
            </Reveal>
          )}
        </Container>
      </section>

      {/* Note */}
      <section className="py-14 bg-white border-t border-line">
        <Container>
          <div className="max-w-3xl">
            <p className="text-[0.68rem] font-semibold tracking-[0.18em] uppercase text-charcoal mb-3">
              A Note to Buyers
            </p>
            <p className="text-[0.88rem] leading-[1.9] text-charcoal/65">
              Property details shared by ISHA REALESTATE are based on information
              made available at the time of enquiry. Buyers are encouraged to
              independently verify all details, including documents, approvals,
              and measurements, and to consult a qualified legal professional
              before making any property decision.
            </p>
          </div>
        </Container>
      </section>
    </main>
  );
}

