import type { Metadata } from "next";
import { ClipboardList, MapPin, MessageSquare } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { EnquiryForm } from "@/components/ui/EnquiryForm";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { getSiteSettings } from "@/lib/data/settings";
import { WHATSAPP_MESSAGES } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Sell Land",
  description:
    "Sell your land with ISHA REALESTATE in Hyderabad and Telangana. Share your location, land type, and approximate size to start an enquiry.",
  alternates: { canonical: "/sell-land" },
  openGraph: {
    title: "Sell Land | ISHA REALESTATE",
    description:
      "Land selling assistance with transparent communication in Hyderabad and Telangana.",
    url: "/sell-land",
  },
};

const steps = [
  {
    icon: ClipboardList,
    title: "Share Your Land Details",
    description:
      "Tell us the location, land type, approximate size and expected price, and optionally attach clear photos of your land.",
  },
  {
    icon: MessageSquare,
    title: "Discuss & Clarify",
    description:
      "Our team will speak with you to understand your expectations and the information available.",
  },
  {
    icon: MapPin,
    title: "Coordinate Next Steps",
    description:
      "We assist with enquiries and communication with interested parties. Final terms are discussed directly with the concerned parties.",
  },
];

export default async function SellLandPage() {
  const BRAND = await getSiteSettings();
  return (
    <main>
      <PageHero
        eyebrow="Sell Land"
        title={
          <>
            Sell your land
            <span className="block italic text-gold">with clarity.</span>
          </>
        }
        description="ISHA REALESTATE assists landowners with enquiries and clear communication in Hyderabad, Telangana, and surrounding regions."
        image="/images/golden-hour-farmland.jpg"
        imageAlt="Indian countryside with greenery and a waterbody at sunset — illustrative regional landscape"
      />

      {/* How it works */}
      <section className="section-padding bg-white" aria-labelledby="sell-process-heading">
        <Container>
          <Reveal>
            <SectionHeading
              eyebrow="How the Process Works"
              heading={
                <>
                  A simple, transparent
                  <span className="block italic text-gold-text">way to begin.</span>
                </>
              }
              description="We focus on clear communication and careful handling of every enquiry."
              className="max-w-2xl mb-12"
              headingId="sell-process-heading"
            />
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7 lg:gap-9">
            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <Reveal key={step.title} delay={i * 0.06}>
                  <div className="h-full border-t-2 border-gold pt-6">
                    <Icon className="w-6 h-6 text-navy mb-4" strokeWidth={1.6} aria-hidden="true" />
                    <p className="text-[0.68rem] font-semibold tracking-[0.18em] uppercase text-gold-text mb-2">
                      Step 0{i + 1}
                    </p>
                    <h3 className="text-[1.05rem] font-semibold text-charcoal">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-[0.9rem] leading-[1.85] text-muted">
                      {step.description}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
          <Reveal delay={0.15}>
            <p className="mt-10 p-5 bg-surface border border-line text-[0.84rem] leading-[1.8] text-muted max-w-3xl">
              ISHA REALESTATE does not promise guaranteed buyers, specific sale
              prices, or timelines. Property details and legal verification
              should always be reviewed independently and with a qualified
              property lawyer.
            </p>
          </Reveal>
        </Container>
      </section>

      {/* Sell enquiry form */}
      <section id="sell-enquiry" className="section-padding bg-surface" aria-labelledby="sell-form-heading">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            <Reveal className="lg:col-span-5">
              <SectionHeading
                eyebrow="Seller Enquiry"
                heading={
                  <>
                    Tell us about
                    <span className="block italic text-gold-text">your land.</span>
                  </>
                }
                description="Share your land details and optional photos. Your enquiry is saved securely for our review team and also opened in WhatsApp so you can reach us instantly."
              />
              <div className="mt-8 border border-line bg-white p-6">
                <p className="text-[0.7rem] font-semibold tracking-[0.16em] uppercase text-navy mb-3">
                  Direct Contact
                </p>
                <a
                  href={BRAND.phoneHref}
                  className="text-[1rem] font-semibold text-charcoal hover:text-gold-text transition-colors"
                >
                  {BRAND.phoneDisplay}
                </a>
                <div className="mt-5 flex flex-col gap-3">
                  <WhatsAppButton
                    label="WhatsApp Our Team"
                    message={WHATSAPP_MESSAGES.sellLand}
                  />
                  <a href={BRAND.emailHref} className="text-[0.86rem] text-muted hover:text-navy transition-colors break-all">
                    {BRAND.email}
                  </a>
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.1} className="lg:col-span-7">
              <div className="bg-white border border-line p-6 sm:p-9">
                <h3 id="sell-form-heading" className="text-[0.72rem] font-semibold tracking-[0.18em] uppercase text-navy mb-7">
                  Land Selling Enquiry Form
                </h3>
                <EnquiryForm intent="sell" idPrefix="sell" />
              </div>
            </Reveal>
          </div>
        </Container>
      </section>
    </main>
  );
}
