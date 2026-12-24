import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SafeImage } from "@/components/ui/SafeImage";
import { SiteVisitForm } from "@/components/ui/SiteVisitForm";

export function SiteVisitSection() {
  return (
    <section
      className="section-padding bg-white"
      aria-labelledby="site-visit-heading"
    >
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 xl:gap-20 items-start">
          {/* Image */}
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
              {/* Caption card */}
              <div className="hidden sm:block absolute -bottom-6 -right-6 lg:-right-8 bg-white border border-line px-7 py-6 max-w-[260px]">
                <p className="font-serif-display text-2xl leading-[1.2] text-charcoal">
                  Walk the land.
                  <span className="block italic text-charcoal/70">Feel the place.</span>
                </p>
              </div>
            </div>
          </Reveal>

          {/* Content + Form */}
          <div className="lg:col-span-7 lg:pt-4">
            <Reveal>
              <p className="eyebrow mb-5 flex items-center gap-3">
                <span className="inline-block h-px w-8 bg-purple" aria-hidden="true" />
                Site Visit Experience
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <h2
                id="site-visit-heading"
                className="font-serif-display text-4xl sm:text-5xl md:text-[3.4rem] leading-[1.08] tracking-[-0.02em] text-charcoal max-w-2xl"
              >
                See it. Experience it.
                <span className="block italic text-charcoal/80">
                  Decide with confidence.
                </span>
              </h2>
            </Reveal>
            <Reveal delay={0.15}>
              <p className="mt-7 text-[1rem] sm:text-[1.05rem] leading-[1.95] text-charcoal/65 max-w-xl">
                Arrange a site visit to understand the property, its
                surroundings, and the available details. We&apos;ll coordinate with you
                to make the visit smooth and informative.
              </p>
            </Reveal>

            <Reveal delay={0.2}>
              <div className="mt-10 pt-10 border-t border-line">
                <p className="text-[0.7rem] font-semibold tracking-[0.2em] uppercase text-charcoal mb-8">
                  Request a Site Visit
                </p>
                <SiteVisitForm />
              </div>
            </Reveal>
          </div>
        </div>
      </Container>
    </section>
  );
}

