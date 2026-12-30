import Link from "next/link";
import { ArrowUpRight, Mail, Phone } from "lucide-react";
import { BRAND } from "@/lib/constants";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";

export function ContactCtaSection() {
  return (
    <section className="py-16 sm:py-20 bg-navy text-white on-dark" aria-labelledby="contact-cta-heading">
      <Container>
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-10">
          <Reveal className="max-w-2xl">
            <p className="eyebrow-gold mb-5 flex items-center gap-3">
              <span className="inline-block h-px w-8 bg-gold" aria-hidden="true" />
              Get in Touch
            </p>
            <h2
              id="contact-cta-heading"
              className="font-serif-display text-4xl sm:text-5xl md:text-6xl leading-[1.05] text-white"
            >
              Ready to explore
              <span className="block italic text-gold">the possibilities?</span>
            </h2>
            <p className="mt-6 text-[1rem] leading-[1.9] text-white/78">
              Speak with ISHA REALESTATE about buying land, selling land, site
              visits, or property document enquiries in Hyderabad and Telangana.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="flex flex-col sm:flex-row lg:flex-col gap-4">
              <WhatsAppButton label="Chat on WhatsApp" className="btn-primary" showIcon />
              <Link href="/contact" className="btn-outline-light">
                Contact Page
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
        </div>
        <Reveal delay={0.15}>
          <div className="mt-12 pt-7 border-t border-white/15 flex flex-col sm:flex-row gap-6 sm:gap-10 text-[0.88rem] text-white/75">
            <a
              href={BRAND.phoneHref}
              className="inline-flex items-center gap-2 hover:text-gold transition-colors"
              aria-label={`Call ISHA REALESTATE at ${BRAND.phoneDisplay}`}
            >
              <Phone className="w-4 h-4 text-gold" aria-hidden="true" />
              {BRAND.phoneDisplay}
            </a>
            <a
              href={BRAND.emailHref}
              className="inline-flex items-center gap-2 hover:text-gold transition-colors"
            >
              <Mail className="w-4 h-4 text-gold" aria-hidden="true" />
              {BRAND.email}
            </a>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
