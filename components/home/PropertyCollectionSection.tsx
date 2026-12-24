import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PropertyCard } from "@/components/ui/PropertyCard";
import { properties } from "@/lib/properties";
import { buildWhatsAppLink, WHATSAPP_MESSAGES } from "@/lib/whatsapp";

export function PropertyCollectionSection() {
  const featured = properties.slice(0, 3);

  return (
    <section
      className="section-padding bg-white"
      aria-labelledby="collection-heading"
      id="properties"
    >
      <Container>
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 mb-14 md:mb-16">
          <Reveal>
            <SectionHeading
              eyebrow="The Collection"
              heading={
                <>
                  Properties chosen
                  <span className="block italic text-charcoal/80">with care.</span>
                </>
              }
              description="Explore available property opportunities with ISHA REALESTATE. For the latest availability and details, reach out to us directly."
              className="max-w-2xl"
            />
          </Reveal>
          <Reveal delay={0.1} className="lg:pb-2">
            <Link
              href="/properties"
              className="inline-flex items-center gap-2 text-[0.75rem] font-semibold tracking-[0.16em] uppercase text-charcoal hover:text-purple transition-colors group"
            >
              View All Properties
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </Link>
          </Reveal>
        </div>

        {featured.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8">
            {featured.map((property, i) => (
              <Reveal key={property.slug} delay={i * 0.08}>
                <PropertyCard property={property} />
              </Reveal>
            ))}
          </div>
        ) : (
          <Reveal>
            <div className="relative border border-line bg-white px-6 py-16 sm:px-12 sm:py-20 md:py-24 text-center overflow-hidden">
              {/* Decorative background */}
              <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-16 bg-purple/30" />
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-px h-16 bg-purple/30" />
                <div className="absolute top-10 right-10 w-24 h-24 border border-line" />
                <div className="absolute bottom-10 left-10 w-24 h-24 border border-line" />
              </div>

              <p className="eyebrow-purple mb-6 flex items-center justify-center gap-3">
                <span className="inline-block h-px w-8 bg-purple" aria-hidden="true" />
                Coming Soon
                <span className="inline-block h-px w-8 bg-purple" aria-hidden="true" />
              </p>
              <h3 className="font-serif-display text-3xl sm:text-4xl md:text-5xl leading-[1.1] tracking-[-0.02em] text-charcoal max-w-2xl mx-auto">
                New property opportunities
                <span className="block italic text-charcoal/75">are on the way.</span>
              </h3>
              <p className="mt-6 text-[0.98rem] sm:text-[1.02rem] leading-[1.9] text-charcoal/65 max-w-xl mx-auto">
                We are carefully curating listings to share with you. In the
                meantime, get in touch for current property updates and
                availability in Hyderabad.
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
                <Link href="/contact" className="btn-outline">
                  Contact Us
                </Link>
              </div>
              <p className="mt-8 text-[0.72rem] tracking-[0.04em] text-charcoal/50">
                Genuine listings with verified details will be added here.
              </p>
            </div>
          </Reveal>
        )}
      </Container>
    </section>
  );
}

