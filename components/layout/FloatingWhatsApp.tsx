"use client";

import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { buildWhatsAppLink, WHATSAPP_MESSAGES } from "@/lib/whatsapp";

export function FloatingWhatsApp() {
  const pathname = usePathname();
  if (pathname === "/site-visit" || pathname === "/contact") return null;

  return (
    <a
      href={buildWhatsAppLink(WHATSAPP_MESSAGES.general)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with ISHA REALESTATE on WhatsApp"
      className={[
        "fixed z-40 group",
        "right-4 bottom-[max(1rem,env(safe-area-inset-bottom))]",
        "sm:right-6 sm:bottom-6",
        "inline-flex items-center gap-3",
      ].join(" ")}
    >
      <span className="hidden sm:inline-flex items-center bg-white text-charcoal text-[0.7rem] font-medium tracking-[0.08em] px-4 py-2.5 shadow-[0_8px_30px_rgba(44,40,48,0.12)] border border-line/70 opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 pointer-events-none">
        WhatsApp Us
      </span>
      <span className="relative flex items-center justify-center w-14 h-14 rounded-full bg-purple text-white shadow-[0_10px_30px_rgba(44,40,48,0.25)] transition-transform duration-300 group-hover:scale-105 group-hover:bg-purple-dark">
        <MessageCircle className="w-6 h-6" strokeWidth={1.6} aria-hidden="true" />
        <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-white rounded-full border-2 border-purple" aria-hidden="true" />
      </span>
    </a>
  );
}
