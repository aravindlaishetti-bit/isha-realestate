import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SafeImage } from "@/components/ui/SafeImage";

export function PropertyOverviewSection() {
  return (
    <section className="section-padding bg-white" aria-labelledby="overview-heading">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-end">
          {/* Image */}
          <Reveal className="lg:col-span-7">
            <div className="relative aspect-[4/5] sm:aspect-[5/4] lg:aspect-[4/5] overflow-hidden bg-[#D9D4DD]">
              <SafeImage
                src="/images/indian-village-aerial.jpg"
                alt="Aerial view of an Indian village surrounded by rice fields and greenery — illustrative agricultural landscape"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 58vw"
                fallbackClassName="bg-[linear-gradient(160deg,_#B8AEC2_0%,_#8A7D96_30%,_#6B587C_60%,_#4A3F55_100%)]"
                fallbackLabel="Agricultural Land Inspiration"
              />
              {/* Subtle corner frame */}
              <div className="absolute top-5 left-5 sm:top-7 sm:left-7 w-16 h-16 border-t border-l border-white/50" aria-hidden="true" />
              <div className="absolute bottom-5 right-5 sm:bottom-7 sm:right-7 w-16 h-16 border-b border-r border-white/50" aria-hidden="true" />
            </div>
          </Reveal>

          {/* Content */}
          <div className="lg:col-span-5 lg:pb-10">
            <Reveal delay={0.1}>
              <p className="eyebrow mb-5 flex items-center gap-3">
                <span className="inline-block h-px w-8 bg-purple" aria-hidden="true" />
                Property Overview
              </p>
            </Reveal>
            <Reveal delay={0.15}>
              <h2
                id="overview-heading"
                className="font-serif-display text-4xl sm:text-5xl md:text-[3.4rem] leading-[1.08] tracking-[-0.02em] text-charcoal"
              >
                A place with
                <span className="block italic text-charcoal/80">possibility.</span>
              </h2>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="mt-7 text-[1rem] sm:text-[1.05rem] leading-[1.95] text-charcoal/65 max-w-lg">
                Every property tells a story. At ISHA REALESTATE, we help you
                explore opportunities with the clarity and personal attention
                you deserve — so you can make a decision that feels right.
              </p>
            </Reveal>
            <Reveal delay={0.25}>
              <p className="mt-6 text-[1rem] leading-[1.95] text-charcoal/65 max-w-lg">
                Whether you are exploring options or ready to take the next
                step, we are here to guide you with honest information and a
                thoughtful approach.
              </p>
            </Reveal>

            <Reveal delay={0.3}>
              <div className="mt-10 flex items-center gap-8">
                <Link href="/properties" className="btn-primary">
                  Explore Properties
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </Reveal>

            <Reveal delay={0.35}>
              <div className="mt-14 pt-8 border-t border-line grid grid-cols-2 gap-8 max-w-md">
                <div>
                  <p className="font-serif-display text-3xl text-charcoal">Personal</p>
                  <p className="mt-2 text-[0.75rem] tracking-[0.12em] uppercase text-charcoal/65">
                    Guidance at every step
                  </p>
                </div>
                <div>
                  <p className="font-serif-display text-3xl text-charcoal">Clear</p>
                  <p className="mt-2 text-[0.75rem] tracking-[0.12em] uppercase text-charcoal/65">
                    Communication always
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </Container>
    </section>
  );
}

