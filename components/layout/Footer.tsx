import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { BRAND, SERVICES } from "@/lib/constants";
import { DEFAULT_WHATSAPP_HREF } from "@/lib/whatsapp";

const EXPLORE_LINKS = [
  { label: "Home", href: "/" },
  { label: "Buy Land", href: "/buy-land" },
  { label: "Sell Land", href: "/sell-land" },
  { label: "All Lands", href: "/lands" },
  { label: "Properties & Guidance", href: "/properties" },
  { label: "Services", href: "/services" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

interface FooterProps {
  email?: string;
  emailHref?: string;
  instagramUrl?: string;
  phoneHref?: string;
  phoneDisplay?: string;
  whatsappHref?: string;
  whatsappDisplay?: string;
  location?: string;
}

export function Footer({
  email = BRAND.email,
  emailHref = BRAND.emailHref,
  instagramUrl = BRAND.instagramUrl,
  phoneHref = BRAND.phoneHref,
  phoneDisplay = BRAND.phoneDisplay,
  whatsappHref = DEFAULT_WHATSAPP_HREF,
  whatsappDisplay = BRAND.whatsappDisplay,
  location = BRAND.location,
}: FooterProps = {}) {
  return (
    <footer className="bg-navy text-white on-dark" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">
        Footer
      </h2>

      {/* CTA band */}
      <div className="border-b border-white/12">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 py-14 lg:py-16">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
            <div className="max-w-2xl">
              <p className="eyebrow-gold mb-4 flex items-center gap-3">
                <span className="inline-block h-px w-8 bg-gold" aria-hidden="true" />
                Start a Conversation
              </p>
              <h3 className="font-serif-display text-4xl sm:text-5xl leading-[1.06] text-white">
                Looking for land in
                <span className="block text-gold italic">Hyderabad &amp; Telangana?</span>
              </h3>
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <a
                href={DEFAULT_WHATSAPP_HREF}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with ISHA REALESTATE on WhatsApp (opens in a new tab)"
                className="btn-primary"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                WhatsApp Us
              </a>
              <a href={phoneHref} className="btn-outline-light">
                <Phone className="w-4 h-4" aria-hidden="true" />
                Call Now
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Main footer */}
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand & contact */}
          <div className="lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <span className="font-serif-display text-3xl tracking-[0.04em] text-white">
                <span className="text-gold">I</span>SHA
              </span>
              <span className="h-6 w-px bg-white/25" aria-hidden="true" />
              <span className="flex flex-col leading-none">
                <span className="text-[0.62rem] font-semibold tracking-[0.26em] uppercase text-white">
                  Realestate
                </span>
                <span className="mt-1 text-[0.54rem] tracking-[0.18em] uppercase text-white/55">
                  Hyderabad
                </span>
              </span>
            </Link>
            <p className="mt-6 text-[0.92rem] leading-[1.85] text-white/70 max-w-sm">
              Property buying and selling assistance, site visit coordination,
              and clear communication in Hyderabad and surrounding regions of
              Telangana.
            </p>
            <div className="mt-7 space-y-4">
              <a
                href={phoneHref}
                className="flex items-start gap-3 text-[0.88rem] text-white/80 hover:text-gold transition-colors"
                aria-label={`Call ISHA REALESTATE at ${phoneDisplay}`}
              >
                <Phone className="w-4 h-4 mt-0.5 text-gold shrink-0" aria-hidden="true" />
                <span>
                  <span className="block text-[0.62rem] tracking-[0.16em] uppercase text-white/45 mb-0.5">
                    Phone
                  </span>
                  {phoneDisplay}
                </span>
              </a>
              <a
                href={emailHref}
                className="flex items-start gap-3 text-[0.88rem] text-white/80 hover:text-gold transition-colors"
              >
                <Mail className="w-4 h-4 mt-0.5 text-gold shrink-0" aria-hidden="true" />
                <span>
                  <span className="block text-[0.62rem] tracking-[0.16em] uppercase text-white/45 mb-0.5">
                    Email
                  </span>
                  {email}
                </span>
              </a>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with ISHA REALESTATE on WhatsApp (opens in a new tab)"
                className="flex items-start gap-3 text-[0.88rem] text-white/80 hover:text-gold transition-colors"
              >
                <MessageCircle className="w-4 h-4 mt-0.5 text-gold shrink-0" aria-hidden="true" />
                <span>
                  <span className="block text-[0.62rem] tracking-[0.16em] uppercase text-white/45 mb-0.5">
                    WhatsApp
                  </span>
                  {whatsappDisplay}
                </span>
              </a>
              <div className="flex items-start gap-3 text-[0.88rem] text-white/80">
                <MapPin className="w-4 h-4 mt-0.5 text-gold shrink-0" aria-hidden="true" />
                <span>
                  <span className="block text-[0.62rem] tracking-[0.16em] uppercase text-white/45 mb-0.5">
                    Location
                  </span>
                  {location}
                </span>
              </div>
            </div>
          </div>

          {/* Explore */}
          <div className="lg:col-span-2 lg:col-start-6">
            <h4 className="text-[0.66rem] font-semibold tracking-[0.22em] uppercase text-gold mb-5">
              Explore
            </h4>
            <ul className="space-y-3">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[0.88rem] text-white/70 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div className="lg:col-span-3">
            <h4 className="text-[0.66rem] font-semibold tracking-[0.22em] uppercase text-gold mb-5">
              Services
            </h4>
            <ul className="space-y-3">
              {SERVICES.map((service) => (
                <li key={service.title} className="text-[0.88rem] text-white/70">
                  {service.title}
                </li>
              ))}
            </ul>
          </div>

          {/* Social & links */}
          <div className="lg:col-span-2">
            <h4 className="text-[0.66rem] font-semibold tracking-[0.22em] uppercase text-gold mb-5">
              Connect
            </h4>
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow ISHA REALESTATE on Instagram (opens in a new tab)"
              className="inline-flex items-center gap-2.5 text-[0.86rem] text-white/75 hover:text-white transition-colors"
            >
              <svg
                className="w-4 h-4 text-gold"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </svg>
              Instagram
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
            <p className="mt-7 text-[0.74rem] leading-[1.8] text-white/45">
              Images on this website are illustrative stock photographs of
              Indian regional landscapes and consultation scenes. They do not
              depict specific ISHA REALESTATE properties or locations.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/12">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="text-[0.74rem] text-white/45">
            &copy; {new Date().getFullYear()} {BRAND.name}. All rights reserved.
          </p>
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
            <Link
              href="/privacy-policy"
              className="text-[0.74rem] text-white/45 hover:text-gold transition-colors"
            >
              Privacy Policy
            </Link>
            
            <a
              href={BRAND.designerLinkedInUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[0.74rem] text-white/45 hover:text-gold transition-colors"
            >
              Designed by Aravind Laishetti
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

