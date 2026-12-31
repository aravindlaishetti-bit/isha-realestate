import Link from "next/link";
import { ArrowUpRight, FileText, Scale, ShieldAlert } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SafeImage } from "@/components/ui/SafeImage";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { WHATSAPP_MESSAGES } from "@/lib/whatsapp";

export function ClearTitleIntroSection() {
  return (
    <section
      className="section-padding bg-white"
      aria-labelledby="clear-title-intro-heading"
    >
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <div className="lg:col-span-6">
            <Reveal>
              <p className="eyebrow mb-5 flex items-center gap-3">
                <span className="inline-block h-px w-8 bg-gold-text" aria-hidden="true" />
                Clear Title Guidance
              </p>
              <h2
                id="clear-title-intro-heading"
                className="font-serif-display text-4xl sm:text-5xl md:text-[3.4rem] leading-[1.06] text-charcoal"
              >
                Understand the documents
                <span className="block italic text-gold-text">before you decide.</span>
              </h2>
              <p className="mt-6 text-[1rem] leading-[1.9] text-muted max-w-xl">
                ISHA REALESTATE assists with document enquiries and helps you
                understand the property-related information made available, so
                you know what to review and what questions to ask.
              </p>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="mt-9 grid grid-cols-1 sm:grid-cols-2 gap-7">
                <div className="border-t border-line pt-5">
                  <FileText className="w-5 h-5 text-gold-text mb-3" aria-hidden="true" />
                  <h3 className="text-[0.95rem] font-semibold text-charcoal">
                    Document Enquiries
                  </h3>
                  <p className="mt-2 text-[0.88rem] leading-[1.8] text-muted">
                    Ask about the available title and land-record information for
                    a property of interest.
                  </p>
                </div>
                <div className="border-t border-line pt-5">
                  <Scale className="w-5 h-5 text-gold-text mb-3" aria-hidden="true" />
                  <h3 className="text-[0.95rem] font-semibold text-charcoal">
                    Independent Verification
                  </h3>
                  <p className="mt-2 text-[0.88rem] leading-[1.8] text-muted">
                    We encourage independent checks and review by a qualified
                    property lawyer before any decision.
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.15}>
              <div className="mt-9 flex flex-col sm:flex-row gap-4">
                <Link
                  href="/properties#clear-title-guidance"
                  className="btn-primary"
                >
                  Clear Title Guidance
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <WhatsAppButton
                  label="Enquire About Documents"
                  message={WHATSAPP_MESSAGES.clearTitle}
                  variant="outline"
                  showIcon={false}
                />
              </div>
            </Reveal>

            <Reveal delay={0.2}>
              <div className="mt-8 p-5 border border-line bg-surface flex items-start gap-3">
                <ShieldAlert
                  className="w-5 h-5 mt-0.5 text-gold-text shrink-0"
                  aria-hidden="true"
                />
                <p className="text-[0.82rem] leading-[1.8] text-muted">
                  ISHA REALESTATE provides guidance and document enquiries only.
                  We do not guarantee clear titles, legal validity, approvals, or
                  dispute-free status. Final legal verification should be
                  completed by a qualified property lawyer.
                </p>
              </div>
            </Reveal>
          </div>

          <Reveal className="lg:col-span-6" delay={0.1}>
            <div className="relative aspect-[4/5] lg:aspect-[5/6] overflow-hidden bg-surface border border-line">
              <SafeImage
                src="/images/indian-consultant-explanation.jpg"
                alt="Two South Asian professionals collaborating at an office desk — illustrative consultant and client discussion"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
                fallbackClassName="bg-forest"
              />
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
