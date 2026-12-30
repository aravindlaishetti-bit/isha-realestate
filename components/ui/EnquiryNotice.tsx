import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { WhatsAppButton } from "./WhatsAppButton";
import { WHATSAPP_MESSAGES } from "@/lib/whatsapp";

interface EnquiryNoticeProps {
  eyebrow?: string;
  heading: string;
  description: string;
  primaryLabel?: string;
  primaryMessage?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
}

export function EnquiryNotice({
  eyebrow = "Enquiry First",
  heading,
  description,
  primaryLabel = "Enquire on WhatsApp",
  primaryMessage = WHATSAPP_MESSAGES.default,
  secondaryHref = "/#site-visit",
  secondaryLabel = "Book a Site Visit",
}: EnquiryNoticeProps) {
  return (
    <div className="border border-line bg-white p-8 sm:p-12 lg:p-16">
      <div className="max-w-3xl">
        <p className="eyebrow mb-5 flex items-center gap-3">
          <span className="inline-block h-px w-8 bg-gold-text" aria-hidden="true" />
          {eyebrow}
        </p>
        <h3 className="font-serif-display text-3xl sm:text-4xl md:text-5xl leading-[1.1] text-charcoal">
          {heading}
        </h3>
        <p className="mt-5 text-[0.98rem] leading-[1.9] text-muted">{description}</p>
        <div className="mt-9 flex flex-col sm:flex-row gap-4">
          <WhatsAppButton label={primaryLabel} message={primaryMessage} />
          <Link href={secondaryHref} className="btn-outline">
            {secondaryLabel}
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
        <p className="mt-7 flex items-start gap-2.5 text-[0.8rem] leading-[1.7] text-muted">
          <ShieldCheck className="w-4 h-4 mt-0.5 text-gold-text shrink-0" aria-hidden="true" />
          We share only confirmed details. No prices, plot numbers, or availability are published without verification.
        </p>
      </div>
    </div>
  );
}
