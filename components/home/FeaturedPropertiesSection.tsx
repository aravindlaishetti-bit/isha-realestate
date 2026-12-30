import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PropertyCard } from "@/components/ui/PropertyCard";
import { EnquiryNotice } from "@/components/ui/EnquiryNotice";
import { getFeaturedPublishedProperties } from "@/lib/data/properties";
import { WHATSAPP_MESSAGES } from "@/lib/whatsapp";

export async function FeaturedPropertiesSection() {
  const { properties } = await getFeaturedPublishedProperties(6);

  return (
    <section id="featured" className="section-padding bg-white" aria-labelledby="featured-heading">
      <Container>
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-12">
          <Reveal>
            <SectionHeading
              eyebrow="Featured Properties"
              heading={
                <>
                  Verified property
                  <span className="block italic text-gold-text">information.</span>
                </>
              }
              description="We publish only confirmed property information. Reach out to our team for current options, pricing, and site visits."
              headingClassName="text-charcoal"
            />
          </Reveal>
          <Reveal delay={0.1} className="lg:pb-2">
            <Link
              href="/lands"
              className="inline-flex items-center gap-2 text-[0.74rem] font-semibold tracking-[0.12em] uppercase text-navy hover:text-gold-text transition-colors group"
            >
              View All Lands
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </Link>
          </Reveal>
        </div>

        {properties.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8">
            {properties.map((property, i) => (
              <Reveal key={property.slug} delay={i * 0.06}>
                <PropertyCard property={property} />
              </Reveal>
            ))}
          </div>
        ) : (
          <Reveal>
            <EnquiryNotice
              eyebrow="Current Availability"
              heading="Enquire for current land options."
              description="Published listings appear here automatically as soon as our team publishes confirmed property information. Until then, contact ISHA REALESTATE directly to discuss your requirements, preferred area, and budget."
              primaryMessage={WHATSAPP_MESSAGES.buyLand}
              secondaryHref="/lands"
              secondaryLabel="Browse All Lands"
            />
          </Reveal>
        )}
      </Container>
    </section>
  );
}
