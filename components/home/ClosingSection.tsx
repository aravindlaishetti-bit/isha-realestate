import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SafeImage } from "@/components/ui/SafeImage";
import { buildWhatsAppLink, WHATSAPP_MESSAGES } from "@/lib/whatsapp";
import { BRAND } from "@/lib/constants";

export function ClosingSection() {

  return (
    <section
      className="relative min-h-[78vh] sm:min-h-[85vh] flex items-end overflow-hidden bg-[#2C2830]"
      aria-labelledby="closing-heading"
    >
      {/* Background */}
      <div className="absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,_#8A7A98_0%,_#5C4D68_28%,_#3D3542_58%,_#2C2830_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(44,40,48,0.1)_0%,rgba(44,40,48,0.35)_100%)]" />
        <SafeImage
          src="/images/golden-hour-farmland.jpg"
          alt="Aerial view of Indian countryside and greenery at sunset — illustrative regional landscape"
          fill
          className="object-cover"
          sizes="100vw"
          fallbackClassName="bg-transparent"
          missingHint="Add golden-hour-farmland.jpg to public/images"
        />
        <div className="absolute inset-0 bg-charcoal/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/75 via-charcoal/25 to-charcoal/10" />
      </div>

      <Container className="relative z-10 py-16 sm:py-20 lg:py-28">
        <div className="max-w-4xl mx-auto text-center">
          <Reveal>
            <p className="eyebrow-purple mb-6 flex items-center justify-center gap-3 text-white/75">
              <span className="inline-block h-px w-8 bg-purple" aria-hidden="true" />
              {BRAND.name}
              <span className="inline-block h-px w-8 bg-purple" aria-hidden="true" />
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <h2
              id="closing-heading"
              className="font-serif-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl leading-[1.02] tracking-[-0.02em] text-white"
            >
              Your next chapter starts
              <span className="block italic text-white/85 mt-1 sm:mt-2">
                with the right place.
              </span>
            </h2>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mt-8 text-[1rem] sm:text-[1.1rem] leading-[1.9] text-white/72 max-w-xl mx-auto">
              Let&apos;s explore the possibilities together.
            </p>
          </Reveal>
          <Reveal delay={0.3}>
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/contact" className="btn-purple">
                Contact ISHA REALESTATE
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
          <Reveal delay={0.4}>
            <div className="mt-14 flex items-center justify-center gap-4">
              <span className="h-px w-10 bg-white/20" aria-hidden="true" />
              <span className="font-serif-display text-2xl tracking-[0.1em] text-white/60">
                <span className="text-purple">I</span>R
              </span>
              <span className="h-px w-10 bg-white/20" aria-hidden="true" />
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

