import Link from "next/link";
import { ArrowUpRight, FileCheck, FolderOpen, Scale, PhoneCall } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SafeImage } from "@/components/ui/SafeImage";
import { buildWhatsAppLink, WHATSAPP_MESSAGES } from "@/lib/whatsapp";

const points = [
  {
    icon: FolderOpen,
    title: "Property Document Enquiry",
    description:
      "Ask about the property-related documents that are available for a particular listing or opportunity.",
  },
  {
    icon: FileCheck,
    title: "Available Document Information",
    description:
      "We help you understand what document information has been made available so you can review it with clarity.",
  },
  {
    icon: Scale,
    title: "Guidance on Verification",
    description:
      "We encourage independent verification and can guide you on the right questions to ask before making a decision.",
  },
  {
    icon: PhoneCall,
    title: "Contact for Assistance",
    description:
      "Reach out for personal assistance in understanding the available property information and next steps.",
  },
];

export function ClearTitleSection() {
  return (
    <section className="section-padding bg-white" aria-labelledby="title-guidance-heading">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Content */}
          <div className="lg:col-span-6">
            <Reveal>
              <p className="eyebrow mb-5 flex items-center gap-3">
                <span className="inline-block h-px w-8 bg-purple" aria-hidden="true" />
                Clear Title Guidance
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <h2
                id="title-guidance-heading"
                className="font-serif-display text-4xl sm:text-5xl md:text-[3.4rem] leading-[1.08] tracking-[-0.02em] text-charcoal max-w-xl"
              >
                Understand the documents
                <span className="block italic text-charcoal/80">before you decide.</span>
              </h2>
            </Reveal>
            <Reveal delay={0.15}>
              <p className="mt-7 text-[1rem] sm:text-[1.05rem] leading-[1.95] text-charcoal/65 max-w-xl">
                ISHA REALESTATE can help you understand available property-related
                document information, so you can ask the right questions and move
                forward with greater confidence.
              </p>
            </Reveal>

            <Reveal delay={0.2}>
              <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-8">
                {points.map((point) => {
                  const Icon = point.icon;
                  return (
                    <div key={point.title} className="border-t border-line pt-5">
                      <Icon className="w-5 h-5 text-purple mb-4" strokeWidth={1.4} aria-hidden="true" />
                      <h3 className="text-[0.9rem] font-semibold tracking-[0.01em] text-charcoal mb-2">
                        {point.title}
                      </h3>
                      <p className="text-[0.85rem] leading-[1.8] text-charcoal/65">
                        {point.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </Reveal>

            <Reveal delay={0.25}>
              <div className="mt-10 flex flex-col sm:flex-row gap-4">
                <a
                  href={buildWhatsAppLink(WHATSAPP_MESSAGES.clearTitle)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                >
                  Enquire About Documents
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
                <Link href="/clear-title-guidance" className="btn-outline">
                  Learn More
                </Link>
              </div>
            </Reveal>

            <Reveal delay={0.3}>
              <div className="mt-10 p-6 sm:p-7 bg-white border border-line">
                <p className="text-[0.68rem] font-semibold tracking-[0.18em] uppercase text-charcoal mb-3">
                  Important Note
                </p>
                <p className="text-[0.83rem] leading-[1.85] text-charcoal/65">
                  ISHA REALESTATE provides general guidance and shares available
                  property-related information only. We do not guarantee clear
                  title, legal validity, approvals, ownership, or dispute-free
                  status of any property. Final legal verification should be
                  performed by a qualified property lawyer or relevant
                  professional before any transaction or decision.
                </p>
              </div>
            </Reveal>
          </div>

          {/* Image */}
          <Reveal className="lg:col-span-6" delay={0.1}>
            <div className="relative aspect-[4/5] lg:aspect-[3/4] overflow-hidden bg-[#D9D4DD]">
              <SafeImage
                src="/images/indian-document-consultation.jpg"
                alt="A bearded man in a turban reviewing documents at an office desk — illustrative document consultation scene"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
                fallbackClassName="bg-[linear-gradient(160deg,_#D9D4DD_0%,_#A9A2B0_40%,_#7A7382_100%)]"
                fallbackLabel="Regional Guidance"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal/20 via-transparent to-transparent" />
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

