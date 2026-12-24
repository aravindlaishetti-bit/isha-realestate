import type { Metadata } from "next";
import { CalendarDays, MapPin, Clock } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SafeImage } from "@/components/ui/SafeImage";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SiteVisitForm } from "@/components/ui/SiteVisitForm";
import { BRAND } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Book a Site Visit",
  description:
    "Book a site visit with ISHA REALESTATE in Hyderabad, Telangana. Experience the property, understand the surroundings, and get your questions answered.",
  alternates: { canonical: "/site-visit" },
  openGraph: {
    title: "Book a Site Visit | ISHA REALESTATE",
    description:
      "Arrange a site visit to understand the property, its surroundings, and the available details.",
    url: "/site-visit",
  },
};

const steps = [
  {
    icon: CalendarDays,
    title: "Request a Visit",
    description:
      "Share your details and preferred date. We'll confirm the visit based on availability.",
  },
  {
    icon: MapPin,
    title: "Visit the Property",
    description:
      "Experience the location, surroundings, and approach in person with our assistance.",
  },
  {
    icon: Clock,
    title: "Get Your Questions Answered",
    description:
      "Understand the available details and ask any questions you have before deciding.",
  },
];

export default function SiteVisitPage() {
  return (
    <main>
      <PageHero
        eyebrow="Site Visit"
        title={
          <>
            See it. Experience it.
            <span className="block italic text-white/85">Decide with confidence.</span>
          </>
        }
        description="Arrange a site visit to understand the property, its surroundings, and the available details."
        image="/images/indian-family-site-visit.jpg"
        imageAlt="An Indian woman and children smiling together in an open green field — illustrative family site-visit scene"
      />

      {/* Steps */}
      <section className="py-14 sm:py-16 bg-white border-b border-line">
        <Container>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <Reveal key={step.title} delay={i * 0.06}>
                  <div className="flex gap-5">
                    <div className="flex items-center justify-center w-11 h-11 border border-purple/30 bg-white shrink-0">
                      <Icon className="w-5 h-5 text-purple" strokeWidth={1.4} aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-[0.62rem] tracking-[0.18em] uppercase text-charcoal/65 mb-1">
                        Step 0{i + 1}
                      </p>
                      <h2 className="text-[0.98rem] font-medium text-charcoal mb-2">
                        {step.title}
                      </h2>
                      <p className="text-[0.85rem] leading-[1.8] text-charcoal/65">
                        {step.description}
                      </p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Form section */}
      <section className="section-padding bg-white">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            <Reveal className="lg:col-span-5">
              <div className="relative">
                <div className="relative aspect-[4/5] overflow-hidden bg-[#D9D4DD]">
                  <SafeImage
                    src="/images/indian-family-site-visit.jpg"
                    alt="An Indian woman and children smiling together in an open green field — illustrative family site-visit scene"
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    fallbackClassName="bg-[linear-gradient(160deg,_#CFC8D6_0%,_#9A90A3_35%,_#6B6272_100%)]"
                    fallbackLabel="Walk the Land"
                  />
                </div>
                <div className="mt-8 p-6 bg-white border border-line">
                  <p className="text-[0.68rem] font-semibold tracking-[0.18em] uppercase text-charcoal mb-3">
                    Need help?
                  </p>
                  <p className="text-[0.88rem] leading-[1.8] text-charcoal/65 mb-4">
                    You can also call or WhatsApp us directly to arrange a site visit.
                  </p>
                  <a
                    href={BRAND.phoneHref}
                    className="text-[0.9rem] font-medium text-charcoal hover:text-purple transition-colors"
                  >
                    {BRAND.phoneDisplay}
                  </a>
                </div>
              </div>
            </Reveal>

            <div className="lg:col-span-7">
              <Reveal>
                <SectionHeading
                  eyebrow="Request a Visit"
                  heading={
                    <>
                      Plan your
                      <span className="block italic text-charcoal/80">site visit.</span>
                    </>
                  }
                  description="Fill in your details below and we'll open WhatsApp with your enquiry so you can send it to us directly."
                  className="mb-10"
                />
              </Reveal>
              <Reveal delay={0.1}>
                <div className="pt-10 border-t border-line">
                  <SiteVisitForm />
                </div>
              </Reveal>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}

