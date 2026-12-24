import type { Metadata } from "next";
import { ArrowUpRight, Mail, MapPin, Phone, MessageCircle } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ContactForm } from "@/components/ui/ContactForm";
import { BRAND } from "@/lib/constants";
import { buildWhatsAppLink, WHATSAPP_MESSAGES } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact ISHA REALESTATE in Hyderabad, Telangana. Call, WhatsApp, or send an enquiry for property updates, site visits, and guidance.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact ISHA REALESTATE",
    description:
      "Get in touch for property opportunities, site visits, and guidance in Hyderabad, Telangana.",
    url: "/contact",
  },
};

export default function ContactPage() {
  return (
    <main>
      <PageHero
        eyebrow="Contact Us"
        title={
          <>
            Let&apos;s start a
            <span className="block italic text-white/85">conversation.</span>
          </>
        }
        description="Have a question or want to explore property opportunities? Reach out to ISHA REALESTATE — we're here to help."
        image="/images/indian-consultant-explanation.jpg"
        imageAlt="Two South Asian professionals collaborating in an office — illustrative consultation scene"
      />

      <section className="section-padding bg-white">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            {/* Contact details */}
            <div className="lg:col-span-5">
              <Reveal>
                <SectionHeading
                  eyebrow="Get in Touch"
                  heading={
                    <>
                      We&apos;re here
                      <span className="block italic text-charcoal/80">to help.</span>
                    </>
                  }
                  description="Reach out by phone, WhatsApp, or email. We'll respond with the information and guidance you need."
                />
              </Reveal>

              <Reveal delay={0.1}>
                <div className="mt-10 space-y-7">
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 border border-line flex items-center justify-center shrink-0">
                      <Phone className="w-4 h-4 text-purple" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-[0.65rem] tracking-[0.18em] uppercase text-charcoal/65 mb-1.5">
                        Phone
                      </p>
                      <a
                        href={BRAND.phoneHref}
                        className="text-[1rem] text-charcoal hover:text-purple transition-colors"
                      >
                        {BRAND.phoneDisplay}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 border border-line flex items-center justify-center shrink-0">
                      <MessageCircle className="w-4 h-4 text-purple" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-[0.65rem] tracking-[0.18em] uppercase text-charcoal/65 mb-1.5">
                        WhatsApp
                      </p>
                      <a
                        href={buildWhatsAppLink(WHATSAPP_MESSAGES.contact)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-[1rem] text-charcoal hover:text-purple transition-colors"
                      >
                        Chat on WhatsApp
                        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 border border-line flex items-center justify-center shrink-0">
                      <Mail className="w-4 h-4 text-purple" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-[0.65rem] tracking-[0.18em] uppercase text-charcoal/65 mb-1.5">
                        Email
                      </p>
                      <a
                        href={BRAND.emailHref}
                        className="text-[1rem] text-charcoal hover:text-purple transition-colors break-all"
                      >
                        {BRAND.email}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 border border-line flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4 text-purple" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-[0.65rem] tracking-[0.18em] uppercase text-charcoal/65 mb-1.5">
                        Location
                      </p>
                      <p className="text-[1rem] text-charcoal">{BRAND.location}</p>
                    </div>
                  </div>
                </div>
              </Reveal>

              <Reveal delay={0.15}>
                <div className="mt-12 p-7 bg-white border border-line">
                  <p className="font-serif-display text-2xl text-charcoal leading-[1.25]">
                    <span className="text-purple">I</span>SHA REALESTATE
                  </p>
                  <p className="mt-4 text-[0.88rem] leading-[1.85] text-charcoal/65">
                    Property updates, enquiries, site visit assistance, clear
                    title guidance, and real estate consultation in Hyderabad,
                    Telangana.
                  </p>
                  <div className="mt-6">
                    <a
                      href={buildWhatsAppLink(WHATSAPP_MESSAGES.general)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-[0.75rem] font-semibold tracking-[0.16em] uppercase text-charcoal hover:text-purple transition-colors"
                    >
                      Message on WhatsApp
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </Reveal>
            </div>

            {/* Form */}
            <div className="lg:col-span-7">
              <Reveal>
                <div className="bg-white lg:pl-4">
                  <p className="text-[0.68rem] font-semibold tracking-[0.2em] uppercase text-charcoal mb-2">
                    Send an Enquiry
                  </p>
                  <p className="text-[0.92rem] leading-[1.85] text-charcoal/65 mb-10 max-w-lg">
                    Fill in your details and your message will be prepared in
                    WhatsApp so you can send it to us directly.
                  </p>
                  <div className="pt-10 border-t border-line">
                    <ContactForm />
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}

