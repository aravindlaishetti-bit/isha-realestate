import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Handshake, MapPin, MessageSquareText } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SafeImage } from "@/components/ui/SafeImage";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { BRAND } from "@/lib/constants";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn about ISHA REALESTATE — a Hyderabad-based property assistance business focused on customer-first communication and clear information for land buyers and sellers.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About ISHA REALESTATE",
    description:
      "Customer-first property assistance in Hyderabad and surrounding regions of Telangana.",
    url: "/about",
  },
};

const principles = [
  {
    icon: Handshake,
    title: "Customer-First Approach",
    description:
      "We listen to your requirements first and respond with assistance suited to what you are actually looking for.",
  },
  {
    icon: MessageSquareText,
    title: "Transparent Communication",
    description:
      "We share available information clearly and avoid unverified claims about availability, pricing, or legal status.",
  },
  {
    icon: MapPin,
    title: "Local Area Assistance",
    description:
      "We assist with property enquiries and area information in Hyderabad, Telangana, and surrounding regions.",
  },
];

export default function AboutPage() {
  return (
    <main>
      <PageHero
        eyebrow="About ISHA REALESTATE"
        title={
          <>
            Property decisions
            <span className="block italic text-gold">deserve clarity.</span>
          </>
        }
        description={`${BRAND.name} is based in ${BRAND.location} and assists customers with land buying and selling enquiries, site visits, location information, and document-related guidance.`}
        image="/images/telangana-green-fields.jpg"
        imageAlt="Green fields and hills near Suryapet, Telangana — illustrative regional landscape"
      />

      {/* Brand introduction & purpose */}
      <section className="section-padding bg-white" aria-labelledby="about-intro-heading">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            <Reveal className="lg:col-span-6">
              <p className="eyebrow mb-5 flex items-center gap-3">
                <span className="inline-block h-px w-8 bg-gold-text" aria-hidden="true" />
                Who We Are
              </p>
              <h2
                id="about-intro-heading"
                className="font-serif-display text-4xl sm:text-5xl md:text-[3.4rem] leading-[1.06] text-charcoal"
              >
                Honest assistance for
                <span className="block italic text-gold-text">land decisions.</span>
              </h2>
              <p className="mt-6 text-[1rem] leading-[1.95] text-muted max-w-xl">
                {BRAND.name} helps people enquire about land, coordinate site
                visits, and understand the type of information worth reviewing
                before a property decision. Our purpose is to make the process
                clearer and easier to navigate, without pressure or inflated
                promises.
              </p>
              <p className="mt-5 text-[0.98rem] leading-[1.95] text-muted max-w-xl">
                We work with buyers and sellers across Hyderabad, Telangana, and
                nearby areas. Details about specific properties are shared only
                when confirmed, and we encourage every customer to verify legal
                and financial details independently.
              </p>
              <div className="mt-9">
                <Link href="/services" className="btn-outline">
                  View Our Services
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </Reveal>

            <Reveal className="lg:col-span-6" delay={0.1}>
              <div className="relative aspect-[4/5] lg:aspect-[5/6] overflow-hidden bg-navy">
                <SafeImage
                  src="/images/indian-consultant-explanation.jpg"
                  alt="Two South Asian professionals collaborating in an office — illustrative consultation scene"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  fallbackClassName="bg-navy"
                />
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Principles */}
      <section className="section-padding bg-surface" aria-labelledby="about-principles-heading">
        <Container>
          <Reveal>
            <SectionHeading
              eyebrow="How We Work"
              heading={
                <>
                  Built around
                  <span className="block italic text-gold-text">clear communication.</span>
                </>
              }
              description="Simple principles that shape every conversation with our customers."
              headingId="about-principles-heading"
              className="max-w-2xl mb-12"
            />
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7 lg:gap-9">
            {principles.map((item, i) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={i * 0.06}>
                  <div className="h-full bg-white border border-line p-7 sm:p-8">
                    <Icon className="w-6 h-6 text-gold-text mb-5" strokeWidth={1.5} aria-hidden="true" />
                    <h3 className="text-[1.05rem] font-semibold text-charcoal">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-[0.9rem] leading-[1.85] text-muted">
                      {item.description}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </Container>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-20 bg-navy text-white on-dark" aria-labelledby="about-cta-heading">
        <Container>
          <Reveal>
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
              <div className="max-w-2xl">
                <p className="eyebrow-gold mb-5 flex items-center gap-3">
                  <span className="inline-block h-px w-8 bg-gold" aria-hidden="true" />
                  Get in Touch
                </p>
                <h2
                  id="about-cta-heading"
                  className="font-serif-display text-4xl sm:text-5xl leading-[1.06] text-white"
                >
                  Have a question?
                  <span className="block italic text-gold">We&apos;re here to help.</span>
                </h2>
                <p className="mt-6 text-[0.98rem] leading-[1.9] text-white/78">
                  Call, WhatsApp, or send an enquiry to speak with ISHA
                  REALESTATE about property assistance in Hyderabad and
                  Telangana.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <WhatsAppButton label="Chat on WhatsApp" className="btn-primary" />
                <Link href="/contact" className="btn-outline-light">
                  Contact Us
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
