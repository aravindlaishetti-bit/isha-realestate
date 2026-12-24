import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, FileCheck, FolderOpen, Scale, PhoneCall, ShieldAlert } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SafeImage } from "@/components/ui/SafeImage";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { buildWhatsAppLink, WHATSAPP_MESSAGES } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Clear Title Guidance",
  description:
    "Understand property-related document information with guidance from ISHA REALESTATE. We help you ask the right questions before making a property decision in Hyderabad.",
  alternates: { canonical: "/clear-title-guidance" },
  openGraph: {
    title: "Clear Title Guidance | ISHA REALESTATE",
    description:
      "Understand the documents before you decide. Get guidance on property document information from ISHA REALESTATE.",
    url: "/clear-title-guidance",
  },
};

const points = [
  {
    icon: FolderOpen,
    title: "Property Document Enquiry",
    description:
      "Ask about the property-related documents that are available for a particular property or opportunity. We help you understand what information can be shared.",
  },
  {
    icon: FileCheck,
    title: "Available Document Information",
    description:
      "We help you understand the document information that has been made available, so you can review it clearly and ask informed questions.",
  },
  {
    icon: Scale,
    title: "Guidance on Verification",
    description:
      "We encourage independent verification and can guide you on the kinds of questions to ask and the steps to consider before making a decision.",
  },
  {
    icon: PhoneCall,
    title: "Contact for Assistance",
    description:
      "Reach out for personal assistance in understanding available property information and getting clarity on your next steps.",
  },
];

export default function ClearTitleGuidancePage() {
  return (
    <main>
      <PageHero
        eyebrow="Clear Title Guidance"
        title={
          <>
            Understand the documents
            <span className="block italic text-white/85">before you decide.</span>
          </>
        }
        description="ISHA REALESTATE can help you understand available property-related document information so you can move forward with greater clarity."
        image="/images/indian-document-consultation.jpg"
        imageAlt="A bearded man in a turban reviewing documents at an office desk — illustrative document consultation scene"
      />

      {/* Intro */}
      <section className="section-padding bg-white">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            <div className="lg:col-span-6">
              <Reveal>
                <SectionHeading
                  eyebrow="Why It Matters"
                  heading={
                    <>
                      Clarity begins
                      <span className="block italic text-charcoal/80">with the right questions.</span>
                    </>
                  }
                />
              </Reveal>
              <Reveal delay={0.1}>
                <p className="mt-7 text-[1rem] sm:text-[1.05rem] leading-[1.95] text-charcoal/65 max-w-xl">
                  Buying a property is a significant decision. Understanding the
                  available documents and knowing what to verify can help you
                  feel more confident before you move forward.
                </p>
              </Reveal>
              <Reveal delay={0.15}>
                <p className="mt-5 text-[1rem] leading-[1.95] text-charcoal/65 max-w-xl">
                  ISHA REALESTATE assists customers by sharing available
                  property-related document information and helping them
                  understand what to look for. We believe informed customers make
                  better decisions.
                </p>
              </Reveal>
              <Reveal delay={0.2}>
                <div className="mt-10">
                  <a
                    href={buildWhatsAppLink(WHATSAPP_MESSAGES.clearTitle)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary"
                  >
                    Enquire About Documents
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </Reveal>
            </div>
            <Reveal className="lg:col-span-6" delay={0.1}>
              <div className="relative aspect-[4/5] overflow-hidden bg-[#D9D4DD]">
                <SafeImage
                  src="/images/indian-document-consultation.jpg"
                  alt="A bearded man in a turban reviewing documents at an office desk — illustrative document consultation scene"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  fallbackClassName="bg-[linear-gradient(160deg,_#D9D4DD_0%,_#A9A2B0_40%,_#7A7382_100%)]"
                  fallbackLabel="Regional Guidance"
                />
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* How we help */}
      <section className="section-padding bg-white">
        <Container>
          <Reveal>
            <SectionHeading
              eyebrow="How We Can Help"
              heading={
                <>
                  Guidance at
                  <span className="block italic text-charcoal/80">every question.</span>
                </>
              }
              description="We help you understand the available information so you can take the right next steps."
              className="max-w-2xl mb-14"
            />
          </Reveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-10">
            {points.map((point, i) => {
              const Icon = point.icon;
              return (
                <Reveal key={point.title} delay={i * 0.05}>
                  <div className="border-t border-line pt-7">
                    <Icon className="w-5 h-5 text-purple mb-4" strokeWidth={1.4} aria-hidden="true" />
                    <h3 className="text-[1.05rem] font-medium text-charcoal mb-3">
                      {point.title}
                    </h3>
                    <p className="text-[0.9rem] leading-[1.85] text-charcoal/65 max-w-md">
                      {point.description}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Important note */}
      <section className="section-padding bg-white">
        <Container>
          <Reveal>
            <div className="max-w-4xl mx-auto">
              <div className="border border-line bg-white p-8 sm:p-10 md:p-12">
                <div className="flex items-start gap-4 mb-6">
                  <div className="flex items-center justify-center w-11 h-11 border border-purple/30 bg-white shrink-0">
                    <ShieldAlert className="w-5 h-5 text-purple" strokeWidth={1.4} aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-[0.68rem] font-semibold tracking-[0.2em] uppercase text-charcoal mb-2">
                      Important Disclaimer
                    </p>
                    <h2 className="font-serif-display text-2xl sm:text-3xl leading-[1.2] text-charcoal">
                      Independent legal verification is essential.
                    </h2>
                  </div>
                </div>
                <div className="space-y-4 text-[0.92rem] leading-[1.9] text-charcoal/65">
                  <p>
                    ISHA REALESTATE provides general guidance and shares available
                    property-related information only. We do not guarantee clear
                    title, legal validity, approvals, ownership, or dispute-free
                    status of any property.
                  </p>
                  <p>
                    The information shared by us should not be treated as legal
                    advice or a legal opinion. Property buyers and interested
                    parties are strongly advised to independently verify all
                    documents, approvals, ownership details, and property
                    information.
                  </p>
                  <p className="text-charcoal/80 font-medium">
                    Final legal verification should be performed by a qualified
                    property lawyer or relevant professional before any
                    transaction or decision.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-20 bg-charcoal text-white">
        <Container>
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
            <Reveal>
              <h2 className="font-serif-display text-3xl sm:text-4xl md:text-5xl leading-[1.1] tracking-[-0.02em] text-white max-w-2xl">
                Have a question about
                <span className="block italic text-white/80">property documents?</span>
              </h2>
              <p className="mt-5 text-[0.95rem] leading-[1.85] text-white/65 max-w-xl">
                Reach out to ISHA REALESTATE for guidance on understanding
                available property-related document information.
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="flex flex-col sm:flex-row gap-4">
                <a
                  href={buildWhatsAppLink(WHATSAPP_MESSAGES.clearTitle)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-purple"
                >
                  WhatsApp Us
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
                <Link href="/contact" className="btn-outline-light">
                  Contact Us
                </Link>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>
    </main>
  );
}

