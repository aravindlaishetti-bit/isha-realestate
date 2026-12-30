import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { SERVICES } from "@/lib/constants";
import { WHATSAPP_MESSAGES } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Services offered by ISHA REALESTATE: buying and selling assistance, site visit coordination, location information, title-document enquiries, documentation support, and pricing information.",
  alternates: { canonical: "/services" },
  openGraph: {
    title: "Services | ISHA REALESTATE",
    description:
      "Clear, practical property assistance in Hyderabad, Telangana and surrounding regions.",
    url: "/services",
  },
};

export default function ServicesPage() {
  return (
    <main>
      <PageHero
        eyebrow="Our Services"
        title={
          <>
            Practical assistance,
            <span className="block italic text-gold">clear communication.</span>
          </>
        }
        description="ISHA REALESTATE supports buyers and sellers with enquiries, site visits, location information, and document-related guidance in Hyderabad and surrounding regions of Telangana."
        image="/images/indian-consultant-explanation.jpg"
        imageAlt="Two South Asian professionals collaborating in an office — illustrative consultation scene"
      />

      <section className="section-padding bg-white" aria-labelledby="services-list-heading">
        <Container>
          <Reveal>
            <SectionHeading
              eyebrow="What We Offer"
              heading={
                <>
                  How we can
                  <span className="block italic text-gold-text">assist you.</span>
                </>
              }
              description="Every service below is an assistance or enquiry service. We share available information honestly and leave final legal and financial decisions to you and the concerned parties."
              headingId="services-list-heading"
              className="max-w-2xl mb-12"
            />
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
            {SERVICES.map((service, i) => (
              <Reveal key={service.title} delay={i * 0.04}>
                <div className="h-full bg-white border border-line p-7 sm:p-8 transition-colors hover:border-gold">
                  <span className="font-serif-display text-2xl text-gold-text">
                    0{i + 1}
                  </span>
                  <h3 className="mt-4 text-[1.06rem] font-semibold text-charcoal">
                    {service.title}
                  </h3>
                  <p className="mt-3 text-[0.9rem] leading-[1.85] text-muted">
                    {service.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.15}>
            <div className="mt-12 p-6 sm:p-8 border border-line bg-surface flex items-start gap-4">
              <span className="gold-rule mt-2 shrink-0" aria-hidden="true" />
              <p className="text-[0.88rem] leading-[1.9] text-muted max-w-4xl">
                ISHA REALESTATE does not guarantee buyers, sellers, prices, clear
                titles, legal approvals, or transaction outcomes. Legal
                verification should always be completed independently by a
                qualified property lawyer.
              </p>
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="section-padding bg-surface" aria-labelledby="services-cta-heading">
        <Container>
          <Reveal>
            <div className="bg-navy text-white on-dark p-8 sm:p-12 lg:p-16">
              <p className="eyebrow-gold mb-5 flex items-center gap-3">
                <span className="inline-block h-px w-8 bg-gold" aria-hidden="true" />
                Get Started
              </p>
              <h2
                id="services-cta-heading"
                className="font-serif-display text-4xl sm:text-5xl leading-[1.06] text-white max-w-2xl"
              >
                Tell us what you need
                <span className="block italic text-gold">and we&apos;ll assist.</span>
              </h2>
              <p className="mt-6 text-[0.98rem] leading-[1.9] text-white/78 max-w-2xl">
                Reach out to enquire about available land, schedule a site visit,
                or ask about property-related documents.
              </p>
              <div className="mt-9 flex flex-col sm:flex-row gap-4">
                <WhatsAppButton
                  label="Chat on WhatsApp"
                  message={WHATSAPP_MESSAGES.default}
                  className="btn-primary"
                />
                <Link href="/contact" className="btn-outline-light">
                  Contact Page
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>
    </main>
  );
}
