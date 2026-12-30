import type { Metadata } from "next";
import type { SVGProps } from "react";
import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone } from "lucide-react";

function InstagramIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}
import { PageHero } from "@/components/ui/PageHero";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ContactForm } from "@/components/ui/ContactForm";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { getSiteSettings } from "@/lib/data/settings";
import { buildWhatsAppLink, DEFAULT_WHATSAPP_MESSAGE } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact ISHA REALESTATE in Hyderabad, Telangana. Call 9991117748, email isharealestateofficial@gmail.com, or send an enquiry via WhatsApp.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact ISHA REALESTATE",
    description:
      "Get in touch for buying land, selling land, site visits, and document enquiries in Hyderabad, Telangana.",
    url: "/contact",
  },
};

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const whatsappHref = buildWhatsAppLink(DEFAULT_WHATSAPP_MESSAGE, settings.whatsappNumber);

  const channels = [
    {
      icon: Phone,
      label: "Phone",
      value: settings.phoneDisplay,
      href: settings.phoneHref,
      external: false,
      aria: `Call ISHA REALESTATE at ${settings.phoneDisplay}`,
    },
    {
      icon: MessageCircle,
      label: "WhatsApp",
      value: settings.whatsappDisplay,
      href: whatsappHref,
      external: true,
      aria: "Chat with ISHA REALESTATE on WhatsApp (opens in a new tab)",
    },
    {
      icon: Mail,
      label: "Email",
      value: settings.email,
      href: settings.emailHref,
      external: false,
      aria: `Email ${settings.email}`,
    },
    {
      icon: InstagramIcon,
      label: "Instagram",
      value: "@isha_realestate_official",
      href: settings.instagramUrl,
      external: true,
      aria: "Visit ISHA REALESTATE on Instagram (opens in a new tab)",
    },
  ];

  return (
    <main>
      <PageHero
        eyebrow="Contact Us"
        title={
          <>
            Let&apos;s start a
            <span className="block italic text-gold">conversation.</span>
          </>
        }
        description="Reach ISHA REALESTATE by phone, WhatsApp, email, or Instagram for land buying and selling enquiries, site visits, and document-related guidance."
        image="/images/indian-consultant-explanation.jpg"
        imageAlt="Two South Asian professionals collaborating in an office — illustrative consultation scene"
      />

      <section className="section-padding bg-white" aria-labelledby="contact-details-heading">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            <div className="lg:col-span-5">
              <Reveal>
                <SectionHeading
                  eyebrow="Contact Details"
                  heading={
                    <>
                      We&apos;re here
                      <span className="block italic text-gold-text">to assist.</span>
                    </>
                  }
                  description="Use any of the verified contact options below, or send an enquiry using the form. We save your enquiry securely so our team can follow up even if WhatsApp is unavailable."
                  headingId="contact-details-heading"
                />
              </Reveal>

              <Reveal delay={0.1}>
                <div className="mt-10 space-y-5">
                  {channels.map((channel) => {
                    const Icon = channel.icon;
                    return (
                      <a
                        key={channel.label}
                        href={channel.href}
                        target={channel.external ? "_blank" : undefined}
                        rel={channel.external ? "noopener noreferrer" : undefined}
                        aria-label={channel.aria}
                        className="flex items-start gap-4 p-5 bg-surface border border-line transition-colors hover:border-gold"
                      >
                        <span className="flex items-center justify-center w-11 h-11 border border-line bg-white shrink-0">
                          <Icon className="w-4 h-4 text-gold-text" aria-hidden="true" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[0.65rem] font-semibold tracking-[0.18em] uppercase text-muted mb-1.5">
                            {channel.label}
                          </span>
                          <span className="block text-[0.98rem] font-medium text-charcoal break-all">
                            {channel.value}
                          </span>
                        </span>
                        <ArrowUpRight className="w-4 h-4 text-muted mt-1 ml-auto shrink-0" aria-hidden="true" />
                      </a>
                    );
                  })}

                  <div className="flex items-start gap-4 p-5 bg-surface border border-line">
                    <span className="flex items-center justify-center w-11 h-11 border border-line bg-white shrink-0">
                      <MapPin className="w-4 h-4 text-gold-text" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block text-[0.65rem] font-semibold tracking-[0.18em] uppercase text-muted mb-1.5">
                        Location
                      </span>
                      <span className="block text-[0.98rem] font-medium text-charcoal">
                        {settings.location}
                      </span>
                    </span>
                  </div>
                </div>
              </Reveal>

              <Reveal delay={0.15}>
                <div className="mt-8">
                  <WhatsAppButton label="Chat on WhatsApp" whatsappNumber={settings.whatsappNumber} />
                </div>
              </Reveal>
            </div>

            <div className="lg:col-span-7">
              <Reveal>
                <div className="border border-line bg-surface p-6 sm:p-9">
                  <p className="text-[0.68rem] font-semibold tracking-[0.2em] uppercase text-navy mb-2">
                    Send an Enquiry
                  </p>
                  <p className="text-[0.92rem] leading-[1.85] text-muted mb-8 max-w-lg">
                    Fill in your details. Your message will be saved for our team and WhatsApp will open so you can send it directly for the fastest response.
                  </p>
                  <div className="pt-8 border-t border-line-dark bg-white p-5 sm:p-7">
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
