"use client";

import { MessageCircle } from "lucide-react";
import { DEFAULT_WHATSAPP_HREF } from "@/lib/whatsapp";

export function FloatingWhatsApp({
  href = DEFAULT_WHATSAPP_HREF,
}: {
  href?: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with ISHA REALESTATE on WhatsApp (opens in a new tab)"
      className="fixed z-40 right-4 sm:right-6 bottom-[max(5.25rem,calc(env(safe-area-inset-bottom)+5.25rem))] group inline-flex items-center gap-3"
    >
      <span className="hidden sm:inline-flex items-center bg-white text-navy text-[0.68rem] font-semibold tracking-[0.08em] px-3.5 py-2 shadow-[0_6px_24px_rgba(23,59,99,0.14)] border border-line opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 pointer-events-none">
        WhatsApp Us
      </span>
      <span className="flex items-center justify-center w-13 h-13 rounded-full bg-navy text-white shadow-[0_10px_28px_rgba(23,59,99,0.28)] transition-transform duration-200 group-hover:scale-105 group-hover:bg-navy-dark border border-gold/50">
        <MessageCircle className="w-6 h-6" strokeWidth={1.8} aria-hidden="true" />
      </span>
    </a>
  );
}
