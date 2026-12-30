import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, FileCheck2, FolderOpen, MapPin, Scale, ShieldAlert } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PropertyCard } from "@/components/ui/PropertyCard";
import { EnquiryNotice } from "@/components/ui/EnquiryNotice";
import { SafeImage } from "@/components/ui/SafeImage";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { TITLE_DOCUMENT_TOPICS } from "@/lib/constants";
import { getPublishedProperties } from "@/lib/data/properties";
import { WHATSAPP_MESSAGES } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Properties & Clear Title Guidance",
  description:
    "Explore published land property listings from ISHA REALESTATE in Hyderabad, Telangana, along with clear title guidance and document enquiry assistance.",
  alternates: { canonical: "/properties" },
  openGraph: {
    title: "Properties | ISHA REALESTATE",
    description:
      "Published property listings and clear title guidance from ISHA REALESTATE in Hyderabad, Telangana.",
    url: "/properties",
  },
};

export default async function PropertiesPage() {
  const { properties } = await getPublishedProperties();
  const available = properties.filter((p) => p.status === "available");
  const display = (available.length > 0 ? available : properties).slice(0, 6);

  return (
    <main>
      <PageHero
        eyebrow="Properties"
        title={
          <>
            Explore properties.
            <span className="block italic text-gold">Find your place.</span>
          </>
        }
        description="We share only confirmed property information. Enquire with ISHA REALESTATE for current availability, location details, site visits, and document guidance."
        image="/images/andhra-agricultural-fields.jpg"
        imageAlt="Aerial view of lush green agricultural fields and a winding path in Andhra Pradesh, India — illustrative agricultural land"
      />

      {/* Published listings */}
      <section className="section-padding bg-white" aria-labelledby="properties-listings-heading">
        <Container>
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-12">
            <Reveal>
              <SectionHeading
                eyebrow="Published Listings"
                heading={
                  <>
                    Available properties
                    <span className="block italic text-gold-text">and enquiries.</span>
                  </>
                }
                description="Only published property information is shown here. For full search, budget, land-type, and availability filters, browse our All Lands page."
                headingId="properties-listings-heading"
                className="max-w-2xl"
              />
            </Reveal>
            <Reveal delay={0.1} className="lg:pb-2 flex flex-wrap items-center gap-6">
              <Link
                href="/lands"
                className="inline-flex items-center gap-2 text-[0.74rem] font-semibold tracking-[0.12em] uppercase text-navy hover:text-gold-text transition-colors group"
              >
                Browse All Lands
                <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
              </Link>
              <Link
                href="/#site-visit"
                className="inline-flex items-center gap-2 text-[0.74rem] font-semibold tracking-[0.12em] uppercase text-navy hover:text-gold-text transition-colors group"
              >
                Book a Site Visit
                <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
              </Link>
            </Reveal>
          </div>

          {display.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8">
                {display.map((property, i) => (
                  <Reveal key={property.slug} delay={i * 0.06}>
                    <PropertyCard property={property} />
                  </Reveal>
                ))}
              </div>
              <div className="mt-12 text-center">
                <Link href="/lands" className="btn-outline">
                  View All Lands &amp; Filter Listings
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </>
          ) : (
            <Reveal>
              <EnquiryNotice
                eyebrow="Enquiry First"
                heading="Published listings appear here as they become available."
                description="We do not display sample plots, estimated prices, or unverified availability. Please contact ISHA REALESTATE with your preferred area or mandal, land type, size, and budget, and our team will share current information directly."
                primaryMessage={WHATSAPP_MESSAGES.default}
                secondaryHref="/buy-land"
                secondaryLabel="Buy Land Enquiry"
              />
            </Reveal>
          )}
        </Container>
      </section>

      {/* Clear Title Guidance inside Properties — anchor preserved */}
      <section
        id="clear-title-guidance"
        className="section-padding bg-surface scroll-mt-24"
        aria-labelledby="clear-title-heading"
      >
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            <Reveal className="lg:col-span-6">
              <p className="eyebrow mb-5 flex items-center gap-3">
                <span className="inline-block h-px w-8 bg-gold-text" aria-hidden="true" />
                Clear Title Guidance
              </p>
              <h2
                id="clear-title-heading"
                className="font-serif-display text-4xl sm:text-5xl md:text-[3.4rem] leading-[1.06] text-charcoal"
              >
                Know what to review
                <span className="block italic text-gold-text">before you commit.</span>
              </h2>
              <p className="mt-6 text-[1rem] leading-[1.9] text-muted max-w-xl">
                ISHA REALESTATE provides document guidance and responds to
                enquiries about property-related records that are available for
                review. We help you understand which types of documents and
                details are worth asking about during a land transaction.
              </p>
              <p className="mt-4 text-[0.95rem] leading-[1.9] text-muted max-w-xl">
                We do not guarantee clear titles, legal validity, approvals, or
                dispute-free status. Final legal verification must be completed
                by a qualified property lawyer.
              </p>
              <Reveal delay={0.08}>
                <div className="mt-9 flex flex-col sm:flex-row gap-4">
                  <WhatsAppButton
                    label="Enquire About Documents"
                    message={WHATSAPP_MESSAGES.clearTitle}
                  />
                  <Link href="/contact" className="btn-outline">
                    Contact Us
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </Reveal>
            </Reveal>

            <Reveal className="lg:col-span-6" delay={0.1}>
              <div className="relative aspect-[4/5] lg:aspect-[5/6] overflow-hidden bg-navy">
                <SafeImage
                  src="/images/indian-document-consultation.jpg"
                  alt="A person reviewing property documents at an office desk — illustrative document consultation scene"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  fallbackClassName="bg-navy"
                />
              </div>
            </Reveal>
          </div>

          {/* Basic land document / verification information */}
          <div className="mt-16 pt-12 border-t border-line-dark">
            <Reveal>
              <p className="eyebrow mb-4 flex items-center gap-3">
                <span className="inline-block h-px w-8 bg-gold-text" aria-hidden="true" />
                Basic Land Document Information
              </p>
              <h3 className="font-serif-display text-3xl sm:text-4xl text-charcoal max-w-2xl">
                General information to ask about, not a legal opinion.
              </h3>
            </Reveal>
            <div className="mt-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {TITLE_DOCUMENT_TOPICS.map((topic, i) => (
                <Reveal key={topic.title} delay={i * 0.05}>
                  <div className="h-full bg-white border border-line p-6">
                    {i === 0 ? (
                      <FolderOpen className="w-5 h-5 text-gold-text mb-4" aria-hidden="true" />
                    ) : i === 1 ? (
                      <FileCheck2 className="w-5 h-5 text-gold-text mb-4" aria-hidden="true" />
                    ) : i === 2 ? (
                      <MapPin className="w-5 h-5 text-gold-text mb-4" aria-hidden="true" />
                    ) : (
                      <Scale className="w-5 h-5 text-gold-text mb-4" aria-hidden="true" />
                    )}
                    <h4 className="text-[0.96rem] font-semibold text-charcoal">
                      {topic.title}
                    </h4>
                    <p className="mt-2.5 text-[0.87rem] leading-[1.8] text-muted">
                      {topic.description}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal delay={0.15}>
              <div className="mt-9 p-6 sm:p-8 border border-line bg-white flex items-start gap-4">
                <ShieldAlert
                  className="w-6 h-6 mt-0.5 text-gold-text shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <h4 className="text-[0.72rem] font-semibold tracking-[0.16em] uppercase text-navy mb-2">
                    Important Note on Verification
                  </h4>
                  <p className="text-[0.9rem] leading-[1.9] text-muted max-w-4xl">
                    The points above are general information only. Document
                    availability and requirements can vary by location and land
                    type. ISHA REALESTATE offers guidance and document enquiries;
                    we are not legal advisors and do not approve or certify
                    titles. Please obtain independent legal verification from a
                    qualified property lawyer and check all records with the
                    relevant authorities before making any decision.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>
    </main>
  );
}
