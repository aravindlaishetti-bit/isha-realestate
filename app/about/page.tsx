import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { BRAND, SERVICES } from "@/lib/constants";
import { buildWhatsAppLink, WHATSAPP_MESSAGES } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about ISHA REALESTATE — a Hyderabad-based real estate consultancy offering personal guidance, property information, site visit assistance, and transparent communication.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About ISHA REALESTATE",
    description:
      "A personal, transparent approach to property guidance in Hyderabad, Telangana.",
    url: "/about",
  },
};

const values = [
  {
    number: "01",
    title: "Personal Assistance",
    description:
      "Every enquiry is handled with care and attention. We take the time to understand what you are looking for and respond with genuine support.",
  },
  {
    number: "02",
    title: "Property Information",
    description:
      "We share available property details clearly and honestly, so you can understand your options before taking the next step.",
  },
  {
    number: "03",
    title: "Site Visit Coordination",
    description:
      "We help arrange site visits so you can experience the property and its surroundings firsthand, at a time that works for you.",
  },
  {
    number: "04",
    title: "Transparent Communication",
    description:
      "Straightforward conversations with no confusion. We believe trust is built through honesty and clarity at every stage.",
  },
  {
    number: "05",
    title: "Customer-Focused Guidance",
    description:
      "Your needs come first. We listen, understand, and guide you toward a decision that feels right for you.",
  },
];

export default function AboutPage() {
  return (
    <main>
      <PageHero
        eyebrow="About Us"
        title={
          <>
            Property decisions
            <span className="block italic text-white/85">deserve clarity.</span>
          </>
        }
        description="ISHA REALESTATE is a Hyderabad-based real estate consultancy built around a simple belief: finding the right property should feel clear, informed, and personal."
        image="/images/telangana-green-fields.jpg"
        imageAlt="Green fields and hills near Suryapet, Telangana, India — illustrative regional landscape"
      />

      {/* Story */}
      <section className="section-padding bg-white">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <div className="lg:col-span-5">
              <Reveal>
                <SectionHeading
                  eyebrow="Our Approach"
                  heading={
                    <>
                      Guidance you can
                      <span className="block italic text-charcoal/80">trust.</span>
                    </>
                  }
                />
              </Reveal>
            </div>
            <div className="lg:col-span-7">
              <Reveal delay={0.1}>
                <p className="text-[1.05rem] sm:text-[1.15rem] leading-[2] text-charcoal/65">
                  At {BRAND.name}, we understand that a property decision is
                  more than a transaction — it&apos;s a personal milestone. That&apos;s why
                  we approach every conversation with patience, honesty, and a
                  genuine commitment to helping you find what&apos;s right.
                </p>
              </Reveal>
              <Reveal delay={0.15}>
                <p className="mt-6 text-[1rem] leading-[1.95] text-charcoal/65">
                  Based in {BRAND.location}, we offer property updates,
                  enquiries, site visit assistance, and guidance on
                  understanding available property document information. Our
                  focus is simple: give you the clarity you need to make a
                  confident decision.
                </p>
              </Reveal>
              <Reveal delay={0.2}>
                <div className="mt-10 pt-8 border-t border-line">
                  <p className="text-[0.68rem] font-semibold tracking-[0.2em] uppercase text-charcoal mb-5">
                    What We Offer
                  </p>
                  <div className="flex flex-wrap gap-x-6 gap-y-3">
                    {SERVICES.map((service) => (
                      <span
                        key={service}
                        className="inline-flex items-center gap-2 text-[0.88rem] text-charcoal/65"
                      >
                        <span className="w-1 h-1 rounded-full bg-purple" aria-hidden="true" />
                        {service}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </Container>
      </section>

      {/* Values */}
      <section className="section-padding bg-white">
        <Container>
          <Reveal>
            <SectionHeading
              eyebrow="What We Stand For"
              heading={
                <>
                  A thoughtful approach
                  <span className="block italic text-charcoal/80">to every enquiry.</span>
                </>
              }
              description="The principles that guide how we work with every customer."
              className="max-w-2xl mb-14 md:mb-16"
            />
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-10">
            {values.map((v, i) => (
              <Reveal key={v.title} delay={i * 0.05}>
                <div className="border-t border-line pt-6">
                  <span className="font-serif-display text-2xl text-purple/60">{v.number}</span>
                  <h3 className="mt-4 text-[1.05rem] font-medium text-charcoal tracking-[0.01em]">
                    {v.title}
                  </h3>
                  <p className="mt-3 text-[0.9rem] leading-[1.85] text-charcoal/65">
                    {v.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* CTA */}
      <section className="section-padding bg-charcoal text-white">
        <Container>
          <div className="max-w-3xl mx-auto text-center">
            <Reveal>
              <p className="eyebrow-purple mb-6 flex items-center justify-center gap-3">
                <span className="inline-block h-px w-8 bg-purple" aria-hidden="true" />
                Let&apos;s Talk
                <span className="inline-block h-px w-8 bg-purple" aria-hidden="true" />
              </p>
              <h2 className="font-serif-display text-4xl sm:text-5xl md:text-6xl leading-[1.06] tracking-[-0.02em] text-white">
                Ready to explore
                <span className="block italic text-white/80">the possibilities?</span>
              </h2>
              <p className="mt-7 text-[1rem] leading-[1.9] text-white/68 max-w-xl mx-auto">
                Whether you have a question or want to schedule a site visit,
                we&apos;re here to help.
              </p>
              <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/contact" className="btn-purple">
                  Contact Us
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <a
                  href={buildWhatsAppLink(WHATSAPP_MESSAGES.general)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline-light"
                >
                  WhatsApp Us
                </a>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>
    </main>
  );
}

