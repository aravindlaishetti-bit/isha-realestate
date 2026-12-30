import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SafeImage } from "@/components/ui/SafeImage";
import { SiteVisitForm } from "@/components/ui/SiteVisitForm";
import { BRAND } from "@/lib/constants";

export function SiteVisitSection() {
  return (
    <section
      id="site-visit"
      className="section-padding bg-surface"
      aria-labelledby="site-visit-heading"
    >
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <Reveal className="lg:col-span-5">
            <div className="relative">
              <div className="relative aspect-[4/5] overflow-hidden bg-navy">
                <SafeImage
                  src="/images/indian-family-site-visit.jpg"
                  alt="An Indian woman and children in an open green field — illustrative family site-visit scene"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  fallbackClassName="bg-navy"
                />
              </div>
              <div className="mt-5 p-6 bg-white border border-line">
                <p className="text-[0.68rem] font-semibold tracking-[0.16em] uppercase text-gold-text mb-2">
                  Prefer to speak directly?
                </p>
                <p className="text-[0.88rem] leading-[1.8] text-muted mb-3">
                  Call or WhatsApp ISHA REALESTATE to discuss a site visit.
                </p>
                <a
                  href={BRAND.phoneHref}
                  className="text-[0.95rem] font-semibold text-navy hover:text-gold-text transition-colors"
                >
                  {BRAND.phoneDisplay}
                </a>
              </div>
            </div>
          </Reveal>

          <div className="lg:col-span-7">
            <Reveal>
              <p className="eyebrow mb-5 flex items-center gap-3">
                <span className="inline-block h-px w-8 bg-gold-text" aria-hidden="true" />
                Site Visit Enquiry
              </p>
              <h2
                id="site-visit-heading"
                className="font-serif-display text-4xl sm:text-5xl md:text-[3.4rem] leading-[1.06] text-charcoal"
              >
                See it. Experience it.
                <span className="block italic text-gold-text">
                  Decide with confidence.
                </span>
              </h2>
              <p className="mt-6 text-[1rem] leading-[1.9] text-muted max-w-xl">
                Request a site visit to understand a location, its surroundings,
                and the available details in person. Your enquiry opens WhatsApp
                with the details you enter.
              </p>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="mt-9 pt-8 border-t border-line">
                <SiteVisitForm />
              </div>
            </Reveal>
          </div>
        </div>
      </Container>
    </section>
  );
}
