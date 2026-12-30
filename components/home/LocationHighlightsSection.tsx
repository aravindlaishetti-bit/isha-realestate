import { MapPin } from "lucide-react";
import { LOCATION_HIGHLIGHTS } from "@/lib/constants";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SafeImage } from "@/components/ui/SafeImage";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { WHATSAPP_MESSAGES } from "@/lib/whatsapp";

export function LocationHighlightsSection() {
  return (
    <section className="section-padding bg-white" aria-labelledby="locations-heading">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="Location Highlights"
            heading={
              <>
                Hyderabad, Telangana
                <span className="block italic text-gold-text">
                  &amp; surrounding areas.
                </span>
              </>
            }
            description="Explore area information and share your preferred district, location, or mandal with our team for specific enquiries."
            className="max-w-2xl mb-12"
            headingId="locations-heading"
          />
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7">
          {LOCATION_HIGHLIGHTS.map((item, i) => (
            <Reveal key={item.name} delay={i * 0.06}>
              <article className="group h-full flex flex-col bg-white border border-line overflow-hidden transition-all duration-300 hover:border-gold hover:shadow-[0_14px_40px_rgba(23,59,99,0.07)]">
                <div className="relative aspect-[4/3] overflow-hidden bg-surface">
                  <SafeImage
                    src={item.image}
                    alt={item.imageAlt}
                    fill
                    className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]"
                    sizes="(max-width: 768px) 100vw, 33vw"
                    fallbackClassName="bg-navy"
                  />
                </div>
                <div className="flex flex-col flex-1 p-6">
                  <p className="flex items-center gap-1.5 text-[0.72rem] font-semibold tracking-[0.12em] uppercase text-gold-text mb-2">
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    Telangana
                  </p>
                  <h3 className="font-serif-display text-2xl text-charcoal">
                    {item.name}
                  </h3>
                  <p className="mt-3 text-[0.88rem] leading-[1.8] text-muted flex-1">
                    {item.description}
                  </p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.15}>
          <div className="mt-10 p-6 sm:p-8 border border-line bg-surface flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <p className="text-[0.7rem] font-semibold tracking-[0.16em] uppercase text-navy mb-2">
                Have a specific area in mind?
              </p>
              <p className="text-[0.92rem] leading-[1.8] text-muted max-w-xl">
                Share your preferred district, area or mandal and we&apos;ll help
                with location information and availability enquiries.
              </p>
            </div>
            <WhatsAppButton
              label="Enquire About Locations"
              message={WHATSAPP_MESSAGES.default}
              className="shrink-0"
            />
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
