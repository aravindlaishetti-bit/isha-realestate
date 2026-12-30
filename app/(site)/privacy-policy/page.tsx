import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { BRAND } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Privacy policy for the ISHA REALESTATE website, including how enquiry details, account data, and cookies are handled.",
  alternates: { canonical: "/privacy-policy" },
  robots: { index: true, follow: true },
};

export default function PrivacyPolicyPage() {
  return (
    <main className="bg-white pt-32 sm:pt-36 lg:pt-40 pb-20 sm:pb-24">
      <Container>
        <div className="max-w-3xl">
          <p className="eyebrow mb-5 flex items-center gap-3">
            <span className="inline-block h-px w-8 bg-gold-text" aria-hidden="true" />
            Legal
          </p>
          <h1 className="font-serif-display text-4xl sm:text-5xl md:text-6xl leading-[1.06] text-charcoal">
            Privacy Policy
          </h1>
          <div className="gold-rule mt-6" />
          <p className="mt-6 text-[0.95rem] leading-[1.9] text-muted">
            Last updated: {new Date().getFullYear()}
          </p>

          <div className="mt-12 space-y-10 text-[0.95rem] leading-[1.95] text-muted">
            <section>
              <h2 className="text-[1.1rem] font-semibold text-charcoal mb-3">Introduction</h2>
              <p>
                {BRAND.name} (&quot;we&quot;, &quot;us&quot;, or &quot;our&quot;) respects your privacy. This
                Privacy Policy explains how information is handled when you visit
                our website, submit an enquiry, book a site visit, use our chatbot,
                or create a customer account.
              </p>
            </section>

            <section>
              <h2 className="text-[1.1rem] font-semibold text-charcoal mb-3">Information You Submit</h2>
              <p>
                When you use our enquiry, contact, site visit, or selling forms,
                you may provide your name, phone number, email address, preferred
                location, land details, expected price/budget, message, and
                preferred visit date/time. This information is securely stored in
                our database (Supabase) so our team can respond and manage follow-up.
              </p>
              <p className="mt-3">
                If you submit a selling enquiry and choose to attach images, those
                images are uploaded to our secure storage so the ISHA REALESTATE team
                can review them. Please do not upload sensitive personal documents.
              </p>
            </section>

            <section>
              <h2 className="text-[1.1rem] font-semibold text-charcoal mb-3">Customer Accounts</h2>
              <p>
                If you create an account, we store your account details (such as
                name, email, and phone) in Supabase Authentication and related
                account records. Your password is handled by Supabase Auth and is
                never stored by this website in plain text. Account login is used
                for customer access only and does not grant administrative access.
              </p>
            </section>

            <section>
              <h2 className="text-[1.1rem] font-semibold text-charcoal mb-3">WhatsApp Communication</h2>
              <p>
                Many forms also open WhatsApp with a pre-filled message so you can
                contact us quickly. WhatsApp is a third-party service and messages
                you send there are handled under WhatsApp&apos;s own terms and privacy
                policy. We receive the information you choose to send in WhatsApp.
              </p>
            </section>

            <section>
              <h2 className="text-[1.1rem] font-semibold text-charcoal mb-3">Chatbot</h2>
              <p>
                The website chatbot provides local guidance and quick contact
                actions. To help our team improve follow-up and review enquiries,
                chatbot messages may be saved in our database. The chatbot is for
                general assistance only and should not be treated as legal advice.
              </p>
            </section>

            <section>
              <h2 className="text-[1.1rem] font-semibold text-charcoal mb-3">Cookies and Session Data</h2>
              <p>
                We use essential cookies/session storage required for secure login,
                password recovery, and basic website functionality. We do not
                intentionally use advertising tracking cookies by default. If
                analytics or additional tracking tools are added in the future,
                this policy will be updated.
              </p>
            </section>

            <section>
              <h2 className="text-[1.1rem] font-semibold text-charcoal mb-3">How We Use Information</h2>
              <p>
                We use submitted information to respond to enquiries, arrange site
                visits, share property information, review selling requests, manage
                customer accounts, and improve our service. We do not sell your
                personal information.
              </p>
            </section>

            <section>
              <h2 className="text-[1.1rem] font-semibold text-charcoal mb-3">Third-Party Services</h2>
              <p>
                We use trusted third-party services to operate this website,
                including Supabase (database, authentication, and file storage),
                WhatsApp, and our hosting provider. These services process data
                only as needed to provide their functionality.
              </p>
            </section>

            <section>
              <h2 className="text-[1.1rem] font-semibold text-charcoal mb-3">Property Information Disclaimer</h2>
              <p>
                Information provided on this website is for general informational
                purposes only. Property details, availability, pricing, and related
                information should be independently verified. ISHA REALESTATE
                does not guarantee clear title, legal validity, approvals,
                ownership, or dispute-free status of any property. Final legal
                verification should be performed by a qualified property lawyer
                or relevant professional.
              </p>
            </section>

            <section>
              <h2 className="text-[1.1rem] font-semibold text-charcoal mb-3">Your Requests</h2>
              <p>
                If you would like to ask about, correct, or request deletion of
                personal information you submitted through this website, please
                contact us using the details below. We will review reasonable
                requests in line with applicable requirements and operational needs.
              </p>
            </section>

            <section>
              <h2 className="text-[1.1rem] font-semibold text-charcoal mb-3">Contact Us</h2>
              <p>
                If you have any questions about this Privacy Policy, you can
                contact us at:
              </p>
              <div className="mt-4 space-y-1 text-charcoal/80">
                <p>{BRAND.name}</p>
                <p>{BRAND.location}</p>
                <p>
                  Phone:{" "}
                  <a href={BRAND.phoneHref} className="underline decoration-gold/60 underline-offset-4 hover:text-navy">
                    {BRAND.phoneDisplay}
                  </a>
                </p>
                <p>
                  Email:{" "}
                  <a href={BRAND.emailHref} className="underline decoration-gold/60 underline-offset-4 hover:text-navy break-all">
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
