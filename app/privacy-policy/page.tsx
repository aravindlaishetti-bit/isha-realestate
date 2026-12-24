import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { BRAND } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Privacy policy for the ISHA REALESTATE website. Learn how we handle information when you contact us.",
  alternates: { canonical: "/privacy-policy" },
  robots: { index: true, follow: true },
};

export default function PrivacyPolicyPage() {
  return (
    <main className="bg-white pt-32 sm:pt-36 lg:pt-40 pb-20 sm:pb-24">
      <Container>
        <div className="max-w-3xl">
          <p className="eyebrow mb-5 flex items-center gap-3">
            <span className="inline-block h-px w-8 bg-purple" aria-hidden="true" />
            Legal
          </p>
          <h1 className="font-serif-display text-4xl sm:text-5xl md:text-6xl leading-[1.06] tracking-[-0.02em] text-charcoal">
            Privacy Policy
          </h1>
          <p className="mt-6 text-[0.95rem] leading-[1.9] text-charcoal/65">
            Last updated: {new Date().getFullYear()}
          </p>

          <div className="mt-12 space-y-10 text-[0.95rem] leading-[1.95] text-charcoal/65">
            <section>
              <h2 className="text-[1.1rem] font-medium text-charcoal mb-3">Introduction</h2>
              <p>
                {BRAND.name} (&quot;we&quot;, &quot;us&quot;, or &quot;our&quot;) respects your privacy. This
                Privacy Policy explains how information is handled when you visit
                our website or contact us.
              </p>
            </section>

            <section>
              <h2 className="text-[1.1rem] font-medium text-charcoal mb-3">Information You Share With Us</h2>
              <p>
                This website does not collect or store personal information
                through a backend database. When you use our contact or site
                visit forms, the details you enter (such as your name, phone
                number, and message) are used to prepare a WhatsApp message on
                your device. The message is sent only when you choose to send it
                through WhatsApp.
              </p>
            </section>

            <section>
              <h2 className="text-[1.1rem] font-medium text-charcoal mb-3">WhatsApp Communication</h2>
              <p>
                If you choose to contact us via WhatsApp, your communication will
                be handled through WhatsApp and subject to WhatsApp&apos;s own terms
                and privacy policy. We receive only the information you choose to
                share with us in that conversation.
              </p>
            </section>

            <section>
              <h2 className="text-[1.1rem] font-medium text-charcoal mb-3">Cookies and Analytics</h2>
              <p>
                This website does not intentionally use tracking cookies or
                third-party analytics tools by default. If analytics or other
                tracking tools are added in the future, this policy will be
                updated accordingly.
              </p>
            </section>

            <section>
              <h2 className="text-[1.1rem] font-medium text-charcoal mb-3">Third-Party Links</h2>
              <p>
                Our website may contain links to third-party services such as
                WhatsApp. We are not responsible for the privacy practices of
                those third-party services.
              </p>
            </section>

            <section>
              <h2 className="text-[1.1rem] font-medium text-charcoal mb-3">Property Information Disclaimer</h2>
              <p>
                Information provided on this website is for general informational
                purposes only. Property details, availability, and related
                information should be independently verified. ISHA REALESTATE
                does not guarantee clear title, legal validity, approvals,
                ownership, or dispute-free status of any property. Final legal
                verification should be performed by a qualified property lawyer
                or relevant professional.
              </p>
            </section>

            <section>
              <h2 className="text-[1.1rem] font-medium text-charcoal mb-3">Contact Us</h2>
              <p>
                If you have any questions about this Privacy Policy, you can
                contact us at:
              </p>
              <div className="mt-4 space-y-1 text-charcoal/80">
                <p>{BRAND.name}</p>
                <p>{BRAND.location}</p>
                <p>
                  Phone:{" "}
                  <a href={BRAND.phoneHref} className="underline decoration-purple/50 underline-offset-4 hover:text-charcoal">
                    {BRAND.phoneDisplay}
                  </a>
                </p>
                <p>
                  Email:{" "}
                  <a href={BRAND.emailHref} className="underline decoration-purple/50 underline-offset-4 hover:text-charcoal break-all">
                    {BRAND.email}
                  </a>
                </p>
              </div>
            </section>
          </div>
        </div>
      </Container>
    </main>
  );
}

