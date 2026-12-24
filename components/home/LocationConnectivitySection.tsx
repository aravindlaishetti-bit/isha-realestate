import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SafeImage } from "@/components/ui/SafeImage";
import { buildWhatsAppLink, WHATSAPP_MESSAGES } from "@/lib/whatsapp";

export function LocationConnectivitySection() {
  return (
    <section
      className="relative bg-charcoal text-white overflow-hidden"
      aria-labelledby="location-heading"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[auto] lg:min-h-[88vh]">
        {/* Image */}
        <div className="relative min-h-[52vh] sm:min-h-[60vh] lg:min-h-full order-2 lg:order-1">
          <SafeImage
            src="/images/hyderabad-road-connectivity.jpg"
            alt="Aerial view of a highway in Hyderabad, India — illustrative regional connectivity"
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 50vw"
            fallbackClassName="bg-[linear-gradient(160deg,_#8A7D96_0%,_#6B587C_30%,_#4A3F55_65%,_#2C2830_100%)]"
            fallbackLabel="Regional Connectivity"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-charcoal/20 lg:to-charcoal/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal/40 via-transparent to-transparent lg:hidden" />
        </div>

        {/* Content */}
        <div className="relative order-1 lg:order-2 flex items-center">
          <Container className="py-16 sm:py-20 lg:py-24 lg:max-w-none lg:px-16 xl:px-24">
            <div className="max-w-xl">
              <Reveal>
                <p className="eyebrow-purple mb-5 flex items-center gap-3">
                  <span className="inline-block h-px w-8 bg-purple" aria-hidden="true" />
                  Location &amp; Connectivity
                </p>
              </Reveal>
              <Reveal delay={0.1}>
                <h2
                  id="location-heading"
                  className="font-serif-display text-4xl sm:text-5xl md:text-6xl leading-[1.06] tracking-[-0.02em] text-white"
                >
                  Location
                  <span className="block italic text-white/80">Matters.</span>
                </h2>
              </Reveal>
              <Reveal delay={0.15}>
                <p className="mt-8 text-[1rem] sm:text-[1.05rem] leading-[1.95] text-white/68">
                  The right location shapes everyday life. From surroundings and
                  approach roads to the character of the neighbourhood, every
                  detail matters when choosing a property.
                </p>
              </Reveal>
              <Reveal delay={0.2}>
                <p className="mt-5 text-[1rem] sm:text-[1.05rem] leading-[1.95] text-white/68">
                  Reach out to ISHA REALESTATE for location details,
                  connectivity information, and guidance on the areas you are
                  considering in and around Hyderabad.
                </p>
              </Reveal>

              <Reveal delay={0.25}>
                <div className="mt-10 space-y-5">
                  {[
                    "Enquire about location details and surroundings",
                    "Understand approach and connectivity information",
                    "Schedule a visit to experience the area in person",
                  ].map((item) => (
                    <div key={item} className="flex items-start gap-4">
                      <span className="mt-2.5 block w-5 h-px bg-purple shrink-0" aria-hidden="true" />
                      <p className="text-[0.92rem] leading-[1.8] text-white/75">{item}</p>
                    </div>
                  ))}
                </div>
              </Reveal>

              <Reveal delay={0.3}>
                <div className="mt-12 flex flex-col sm:flex-row gap-4">
                  <a
                    href={buildWhatsAppLink(WHATSAPP_MESSAGES.location)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-purple"
                  >
                    Enquire About Location
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                  <Link href="/locations" className="btn-outline-light">
                    View Locations
                  </Link>
                </div>
              </Reveal>
            </div>
          </Container>
        </div>
      </div>
    </section>
  );
}

