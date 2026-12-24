import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { BRAND, SERVICES } from "@/lib/constants";
import { buildWhatsAppLink, WHATSAPP_MESSAGES } from "@/lib/whatsapp";

const EXPLORE_LINKS = [
  { label: "About Us", href: "/about" },
  { label: "Explore Properties", href: "/properties" },
  { label: "Locations", href: "/locations" },
  { label: "Clear Title Guidance", href: "/clear-title-guidance" },
  { label: "Book a Site Visit", href: "/site-visit" },
  { label: "Contact Us", href: "/contact" },
];

const INSTAGRAM_URL = "https://www.instagram.com/isha_realestate_official/";
const DESIGNER_LINKEDIN_URL = "https://www.linkedin.com/in/aravind-laishetti-32491037a/";

export function Footer() {
  return (
    <footer className="bg-charcoal text-white" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">
        Footer
      </h2>

      {/* Top CTA band */}
      <div className="border-b border-white/10">
        <div className="mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-12 py-14 md:py-18 lg:py-20">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-10">
            <div className="max-w-3xl">
              <p className="eyebrow-purple mb-5">
                <span className="inline-block mr-3 text-purple/70" aria-hidden="true">—</span>
                A Personal Approach to Property
              </p>
              <h3 className="font-serif-display text-4xl sm:text-5xl md:text-6xl leading-[1.05] tracking-[-0.02em] text-white">
                Your next chapter starts
                <span className="block text-white/65 italic">with the right place.</span>
              </h3>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 lg:pb-2">
              <Link href="/contact" className="btn-purple">
                Contact Us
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
          </div>
        </div>
      </div>

      {/* Main footer */}
      <div className="mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-12 py-14 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8">
          {/* Brand */}
          <div className="lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-3 group">
              <span className="font-serif-display text-3xl tracking-[0.08em] text-white">
                <span className="text-purple">I</span>R
              </span>
              <span className="h-6 w-px bg-white/20" aria-hidden="true" />
              <span className="flex flex-col leading-none">
                <span className="text-[0.68rem] font-semibold tracking-[0.32em] uppercase text-white">
                  Isha Realestate
                </span>
                <span className="mt-1 text-[0.55rem] tracking-[0.2em] uppercase text-white/50">
                  Hyderabad
                </span>
              </span>
            </Link>
            <p className="mt-7 text-[0.95rem] leading-[1.85] text-white/65 max-w-sm">
              A premium real estate consultancy offering personal guidance,
              property information, and site visit assistance in Hyderabad,
              Telangana.
            </p>
            <div className="mt-8 space-y-4">
              <a
                href={BRAND.phoneHref}
                className="flex items-start gap-3 text-[0.88rem] text-white/75 hover:text-white transition-colors group"
              >
                <Phone className="w-4 h-4 mt-0.5 text-purple/80 shrink-0" aria-hidden="true" />
                <span>
                  <span className="block text-[0.65rem] tracking-[0.16em] uppercase text-white/40 mb-1">
                    Phone
                  </span>
                  {BRAND.phoneDisplay}
                </span>
              </a>
              <a
                href={BRAND.emailHref}
                className="flex items-start gap-3 text-[0.88rem] text-white/75 hover:text-white transition-colors"
              >
                <Mail className="w-4 h-4 mt-0.5 text-purple/80 shrink-0" aria-hidden="true" />
                <span>
                  <span className="block text-[0.65rem] tracking-[0.16em] uppercase text-white/40 mb-1">
                    Email
                  </span>
                  {BRAND.email}
                </span>
              </a>
              <div className="flex items-start gap-3 text-[0.88rem] text-white/75">
                <MapPin className="w-4 h-4 mt-0.5 text-purple/80 shrink-0" aria-hidden="true" />
                <span>
                  <span className="block text-[0.65rem] tracking-[0.16em] uppercase text-white/40 mb-1">
                    Location
                  </span>
                  {BRAND.location}
                </span>
              </div>
            </div>
          </div>

          {/* Explore */}
          <div className="lg:col-span-2 lg:col-start-6">
            <h4 className="text-[0.68rem] font-semibold tracking-[0.22em] uppercase text-white/45 mb-6">
              Explore
            </h4>
            <ul className="space-y-3.5">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[0.88rem] text-white/70 hover:text-white transition-colors duration-300 inline-flex items-center gap-2 group"
                  >
                    <span className="w-0 group-hover:w-3 h-px bg-purple transition-all duration-300" aria-hidden="true" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div className="lg:col-span-3">
            <h4 className="text-[0.68rem] font-semibold tracking-[0.22em] uppercase text-white/45 mb-6">
              Services
            </h4>
            <ul className="space-y-3.5">
              {SERVICES.map((service) => (
                <li key={service} className="text-[0.88rem] text-white/70">
                  {service}
                </li>
              ))}
            </ul>
            <div className="mt-10 pt-8 border-t border-white/10">
              <p className="text-[0.7rem] leading-[1.8] text-white/40 max-w-xs">
                ISHA REALESTATE provides property information and guidance.
                Customers are advised to independently verify all property
                details and consult a qualified legal professional before making
                any decision.
              </p>
              <p className="mt-3 text-[0.7rem] leading-[1.8] text-white/40 max-w-xs">
                Images on this website are illustrative stock photographs of
                Indian regional landscapes and consultation scenes; they do not
                depict specific ISHA REALESTATE properties or locations.
              </p>
            </div>
          </div>

          {/* Quick action */}
          <div className="lg:col-span-2">
            <h4 className="text-[0.68rem] font-semibold tracking-[0.22em] uppercase text-white/45 mb-6">
              Get in Touch
            </h4>
            <p className="text-[0.88rem] leading-[1.8] text-white/65 mb-6">
              Have a question or want to explore property opportunities? We&apos;re
              here to help.
            </p>
            <a
              href={buildWhatsAppLink(WHATSAPP_MESSAGES.general)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[0.75rem] font-medium tracking-[0.16em] uppercase text-purple hover:text-white transition-colors"
            >
              Start a Conversation
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <div className="mt-7 pt-6 border-t border-white/10">
              <p className="text-[0.65rem] font-semibold tracking-[0.2em] uppercase text-white/40 mb-3">
                Follow Us
              </p>
              <div className="flex items-center gap-3">
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Follow ISHA REALESTATE on Instagram"
                  title="Follow ISHA REALESTATE on Instagram"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/70 hover:border-purple hover:text-purple hover:bg-purple/10 transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-[18px] h-[18px]"
                    aria-hidden="true"
                  >
                    <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
                    <circle cx="12" cy="12" r="4.2" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-12 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="text-[0.72rem] text-white/40 tracking-[0.02em]">
            &copy; {new Date().getFullYear()} {BRAND.name}. All rights reserved.
          </p>
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
            <Link
              href="/privacy-policy"
              className="text-[0.72rem] text-white/40 hover:text-white/75 transition-colors tracking-[0.02em]"
            >
              Privacy Policy
            </Link>
            <Link
              href="/contact"
              className="text-[0.72rem] text-white/40 hover:text-white/75 transition-colors tracking-[0.02em]"
            >
              Contact
            </Link>
            <a
              href={DESIGNER_LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[0.72rem] text-white/40 hover:text-purple transition-colors tracking-[0.02em]"
            >
              Designed by Aravind Laishetti
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}


