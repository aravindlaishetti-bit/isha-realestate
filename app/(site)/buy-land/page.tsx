import type { Metadata } from "next";
import { MapPin } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import Link from "next/link";
import { EnquiryForm } from "@/components/ui/EnquiryForm";
import { SiteVisitForm } from "@/components/ui/SiteVisitForm";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { LandsExplorer } from "@/components/properties/LandsExplorer";
import { getPublishedProperties } from "@/lib/data/properties";
import { BRAND, LOCATION_HIGHLIGHTS } from "@/lib/constants";
import { WHATSAPP_MESSAGES } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Buy Land",
  description:
    "Enquire about buying land in Hyderabad, Telangana and surrounding areas with ISHA REALESTATE. Share your preferred location, land type, size, and budget.",
  alternates: { canonical: "/buy-land" },
  openGraph: {
    title: "Buy Land | ISHA REALESTATE",
    description:
      "Land buying assistance, budget enquiries, and site visit coordination in Hyderabad and Telangana.",
    url: "/buy-land",
  },
};

export const dynamic = "force-dynamic";

export default async function BuyLandPage() {
  const { properties, unavailable, message } = await getPublishedProperties();

  return (
    <main>
      <PageHero
        eyebrow="Buy Land"
        title={
          <>
            Find land that
            <span className="block italic text-gold">fits your plans.</span>
          </>
        }
        description="Share your preferred location, land type, approximate size, and budget. ISHA REALESTATE assists with enquiries and site visits in Hyderabad and surrounding regions of Telangana."
        image="/images/hyderabad-open-plots.jpg"
        imageAlt="Aerial view of rural farmlands and a roadway on the outskirts of Hyderabad — illustrative regional landscape"
      />

      {/* Listings or honest enquiry state */}
      <section className="section-padding bg-white" aria-labelledby="buy-availability-heading">
        <Container>
          <Reveal>
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10">
              <SectionHeading
                eyebrow="Current Options"
                heading={
                  <>
                    Available land
                    <span className="block italic text-gold-text">information.</span>
                  </>
                }
                description="Filter published land by search keyword, location, budget and land type. Only listings published by our team appear here."
                className="max-w-2xl"
                headingId="buy-availability-heading"
              />
              <Link href="/lands" className="btn-outline self-start lg:self-auto">
                Open Full All Lands Explorer
              </Link>
            </div>
          </Reveal>

          <LandsExplorer
            properties={properties}
            unavailable={unavailable}
            unavailableMessage={message}
            showAvailabilityFilter={false}
            defaultAvailability="available"
            syncUrl={false}
            idPrefix="buy-lands"
          />
        </Container>
      </section>

      {/* Coverage / location & mandal info */}
      <section className="section-padding bg-surface" aria-labelledby="buy-areas-heading">
        <Container>
          <Reveal>
            <SectionHeading
              eyebrow="Locations We Assist With"
              heading={
                <>
                  Share your preferred
                  <span className="block italic text-gold-text">area or mandal.</span>
                </>
              }
              description="We assist with location and mandal enquiries across Hyderabad, Telangana, and nearby regions. Specific availability and details are shared on enquiry."
              className="max-w-2xl mb-11"
              headingId="buy-areas-heading"
            />
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {LOCATION_HIGHLIGHTS.map((area, i) => (
              <Reveal key={area.name} delay={i * 0.05}>
                <div className="h-full bg-white border border-line p-6">
                  <MapPin className="w-5 h-5 text-gold-text mb-3" aria-hidden="true" />
                  <h3 className="font-serif-display text-2xl text-charcoal">
                    {area.name}
                  </h3>
                  <p className="mt-2.5 text-[0.88rem] leading-[1.8] text-muted">
                    {area.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal delay={0.15}>
            <p className="mt-7 text-[0.8rem] leading-[1.8] text-muted max-w-2xl">
              Location and mandal details, plot sizes, land types, and pricing
              are shared only when confirmed for a specific enquiry. We do not
              publish unverified availability or locations.
            </p>
          </Reveal>
        </Container>
      </section>

      {/* Buying enquiry form */}
      <section id="buy-enquiry" className="section-padding bg-white" aria-labelledby="buy-enquiry-heading">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            <Reveal className="lg:col-span-5">
              <SectionHeading
                eyebrow="Buying Enquiry"
                heading={
                  <>
                    Tell us your
                    <span className="block italic text-gold-text">requirements.</span>
                  </>
                }
                description="Share a few details. We save your enquiry securely for our team and open WhatsApp so you can send it directly to us right away."
              />
              <div className="mt-8 p-6 border border-line bg-surface">
                <p className="text-[0.7rem] font-semibold tracking-[0.16em] uppercase text-navy mb-3">
                  Prefer a direct conversation?
                </p>
                <a
                  href={BRAND.phoneHref}
                  className="text-[1rem] font-semibold text-charcoal hover:text-gold-text transition-colors"
                >
                  {BRAND.phoneDisplay}
                </a>
                <div className="mt-5">
                  <WhatsAppButton label="WhatsApp Our Team" message={WHATSAPP_MESSAGES.buyLand} />
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.1} className="lg:col-span-7">
              <div className="border border-line p-6 sm:p-9">
                <h3 id="buy-enquiry-heading" className="text-[0.72rem] font-semibold tracking-[0.18em] uppercase text-navy mb-7">
                  Land Buying Enquiry Form
                </h3>
                <EnquiryForm intent="buy" idPrefix="buy" />
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Site visit enquiry */}
      <section className="section-padding bg-surface" aria-labelledby="buy-visit-heading">
        <Container>
          <div className="max-w-3xl mx-auto">
            <Reveal>
              <SectionHeading
                eyebrow="Site Visit Enquiry"
                heading={
                  <>
                    Visit the location
                    <span className="block italic text-gold-text">in person.</span>
                  </>
                }
                description="Request a site visit for an area or property of interest. We'll coordinate based on availability."
                align="center"
                className="mb-10"
                headingId="buy-visit-heading"
              />
            </Reveal>
            <Reveal delay={0.1}>
              <div className="bg-white border border-line p-6 sm:p-9">
                <SiteVisitForm />
              </div>
            </Reveal>
          </div>
        </Container>
      </section>
    </main>
  );
}
