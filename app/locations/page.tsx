import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SafeImage } from "@/components/ui/SafeImage";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { buildWhatsAppLink, WHATSAPP_MESSAGES } from "@/lib/whatsapp";
import { BRAND } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Locations",
  description:
    "Explore property locations with ISHA REALESTATE in Hyderabad, Telangana. Enquire about location details, surroundings, and connectivity.",
  alternates: { canonical: "/locations" },
  openGraph: {
    title: "Locations | ISHA REALESTATE",
    description:
      "Location matters. Enquire about property locations and connectivity in Hyderabad, Telangana.",
    url: "/locations",
  },
};

const enquiryPoints = [
  {
    title: "Surroundings & Neighbourhood",
    description:
      "Understand the character of the area, nearby surroundings, and what makes the location right for you.",
  },
  {
    title: "Approach & Connectivity",
    description:
      "Ask about approach roads and connectivity details for the locations you are considering.",
  },
  {
    title: "On-Ground Perspective",
    description:
      "Schedule a site visit to experience the location in person and get a real feel for the area.",
  },
];

export default function LocationsPage() {
  return (
    <main>
      <PageHero
        eyebrow="Locations"
        title={
          <>
            Location
            <span className="block italic text-white/85">matters.</span>
          </>
        }
        description="The right location shapes everyday life. Enquire with ISHA REALESTATE for location details and connectivity information in and around Hyderabad."
        image="/images/warangal-surroundings.jpg"
        imageAlt="Historic stone gateways amidst greenery in Warangal, Telangana, India — illustrative regional surroundings"
      />

      {/* Intro */}
      <section className="section-padding bg-white">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <Reveal className="lg:col-span-6">
              <div className="relative aspect-[4/5] sm:aspect-[5/4] overflow-hidden bg-[#D9D4DD]">
                <SafeImage
                  src="/images/hyderabad-road-connectivity.jpg"
                  alt="Aerial view of a highway amidst greenery in Hyderabad, India — illustrative regional connectivity"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  fallbackClassName="bg-[linear-gradient(160deg,_#8A7D96_0%,_#6B587C_30%,_#4A3F55_65%,_#2C2830_100%)]"
                  fallbackLabel="Regional Connectivity"
                />
              </div>
            </Reveal>
            <div className="lg:col-span-6">
              <Reveal>
                <SectionHeading
                  eyebrow="Hyderabad, Telangana"
                  heading={
                    <>
                      A city of
                      <span className="block italic text-charcoal/80">growing possibilities.</span>
                    </>
                  }
                  description="Hyderabad offers a diverse range of property opportunities across its many neighbourhoods and developing areas. Choosing the right location is one of the most important parts of your property decision."
                />
              </Reveal>
              <Reveal delay={0.1}>
                <p className="mt-6 text-[1rem] leading-[1.95] text-charcoal/65 max-w-xl">
                  At {BRAND.name}, we help you understand the locations you are
                  considering — from surroundings and approach to the practical
                  details that matter. For specific location information and
                  connectivity details, we invite you to get in touch.
                </p>
              </Reveal>
              <Reveal delay={0.15}>
                <div className="mt-10">
                  <a
                    href={buildWhatsAppLink(WHATSAPP_MESSAGES.location)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary"
                  >
                    Enquire About Location
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </Reveal>
            </div>
          </div>
        </Container>
      </section>

      {/* Enquiry points */}
      <section className="section-padding bg-white">
        <Container>
          <Reveal>
            <SectionHeading
              eyebrow="What You Can Enquire About"
              heading={
                <>
                  Get the details
                  <span className="block italic text-charcoal/80">that matter.</span>
                </>
              }
              description="We provide location-related information based on what's available, so you can make an informed decision."
              className="max-w-2xl mb-14"
            />
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
            {enquiryPoints.map((point, i) => (
              <Reveal key={point.title} delay={i * 0.06}>
                <div className="border-t border-line pt-7">
                  <span className="font-serif-display text-2xl text-purple/60">0{i + 1}</span>
                  <h3 className="mt-4 text-[1.05rem] font-medium text-charcoal">
                    {point.title}
                  </h3>
                  <p className="mt-3 text-[0.9rem] leading-[1.85] text-charcoal/65">
                    {point.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Location note / CTA */}
      <section className="section-padding bg-charcoal text-white">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-7">
              <Reveal>
                <p className="eyebrow-purple mb-5 flex items-center gap-3">
                  <span className="inline-block h-px w-8 bg-purple" aria-hidden="true" />
                  {BRAND.location}
                </p>
                <h2 className="font-serif-display text-4xl sm:text-5xl md:text-6xl leading-[1.06] tracking-[-0.02em] text-white">
                  Let&apos;s find the
                  <span className="block italic text-white/80">right location for you.</span>
                </h2>
                <p className="mt-7 text-[1rem] leading-[1.9] text-white/68 max-w-xl">
                  Every buyer has different priorities. Tell us what you&apos;re
                  looking for, and we&apos;ll share available location details and
                  property opportunities that match your needs.
                </p>
              </Reveal>
            </div>
            <div className="lg:col-span-5 lg:flex lg:justify-end">
              <Reveal delay={0.1}>
                <div className="flex flex-col sm:flex-row lg:flex-col gap-4">
                  <a
                    href={buildWhatsAppLink(WHATSAPP_MESSAGES.location)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-purple"
                  >
                    WhatsApp Us
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                  <Link href="/site-visit" className="btn-outline-light">
                    Book a Site Visit
                  </Link>
                </div>
              </Reveal>
            </div>
          </div>
          <Reveal delay={0.15}>
            <div className="mt-14 pt-8 border-t border-white/10 flex items-start gap-3 text-white/45">
              <MapPin className="w-4 h-4 mt-0.5 text-purple/70 shrink-0" aria-hidden="true" />
              <p className="text-[0.8rem] leading-[1.8] max-w-2xl">
                ISHA REALESTATE serves customers in {BRAND.location}. Specific
                location details, distances, and connectivity information are
                shared on enquiry based on the property of interest.
              </p>
            </div>
          </Reveal>
        </Container>
      </section>
    </main>
  );
}

