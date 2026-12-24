"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, Phone } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { BRAND, NAV_LINKS } from "@/lib/constants";
import { buildWhatsAppLink, WHATSAPP_MESSAGES } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

export function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onResize = () => {
      if (window.innerWidth >= 1024) setOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [open]);

  // Close menu on route change (when pathname changes, render resets via key below)
  const solid = !isHome || scrolled || open;

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500",
        solid
          ? "bg-white/96 backdrop-blur-md border-b border-line/80 shadow-[0_1px_0_rgba(44,40,48,0.04)]"
          : "bg-transparent border-b border-transparent"
      )}
    >
      <div className="mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-12">
        <div className="flex h-20 lg:h-24 items-center justify-between gap-6">
          {/* Logo */}
          <Link
            href="/"
            className="relative z-10 flex items-center gap-3 group"
            aria-label="ISHA REALESTATE home"
            onClick={() => setOpen(false)}
          >
            <span
              className={cn(
                "font-serif-display text-[1.6rem] sm:text-[1.85rem] leading-none tracking-[0.08em] font-medium transition-colors duration-300",
                solid ? "text-charcoal" : "text-white"
              )}
            >
              <span className="text-purple">I</span>R
            </span>
            <span
              className={cn(
                "hidden sm:block h-6 w-px transition-colors duration-300",
                solid ? "bg-charcoal/20" : "bg-white/35"
              )}
              aria-hidden="true"
            />
            <span className="hidden sm:flex flex-col leading-none">
              <span
                className={cn(
                  "text-[0.68rem] font-semibold tracking-[0.32em] uppercase transition-colors duration-300",
                  solid ? "text-charcoal" : "text-white"
                )}
              >
                Isha Realestate
              </span>
              <span
                className={cn(
                  "mt-1 text-[0.55rem] tracking-[0.2em] uppercase transition-colors duration-300",
                  solid ? "text-charcoal/65" : "text-white/70"
                )}
              >
                Hyderabad
              </span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav
            className="hidden lg:flex items-center gap-7 xl:gap-9"
            aria-label="Primary navigation"
          >
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative text-[0.72rem] font-medium tracking-[0.16em] uppercase transition-colors duration-300 py-2",
                    solid
                      ? active
                        ? "text-purple"
                        : "text-charcoal/70 hover:text-purple"
                      : active
                        ? "text-white"
                        : "text-white/75 hover:text-white"
                  )}
                >
                  {link.label}
                  <span
                    className={cn(
                      "absolute left-0 -bottom-0.5 h-px bg-purple transition-all duration-300",
                      active ? "w-full" : "w-0"
                    )}
                    aria-hidden="true"
                  />
                </Link>
              );
            })}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden lg:flex items-center gap-5">
            <a
              href={BRAND.phoneHref}
              className={cn(
                "inline-flex items-center gap-2 text-[0.72rem] tracking-[0.1em] font-medium transition-colors duration-300",
                solid
                  ? "text-charcoal/75 hover:text-charcoal"
                  : "text-white/80 hover:text-white"
              )}
              aria-label={`Call ${BRAND.phoneDisplay}`}
            >
              <Phone className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden xl:inline">{BRAND.phoneDisplay}</span>
            </a>
            <a
              href={buildWhatsAppLink(WHATSAPP_MESSAGES.general)}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "inline-flex items-center justify-center px-5 py-3 text-[0.68rem] font-semibold tracking-[0.18em] uppercase transition-all duration-300 border",
                solid
                  ? "border-purple text-purple hover:bg-purple hover:text-white"
                  : "border-white/60 text-white hover:bg-white hover:text-charcoal"
              )}
            >
              WhatsApp
            </a>
          </div>

          {/* Mobile toggle */}
          <button
            type="button"
            className={cn(
              "lg:hidden relative z-10 inline-flex items-center justify-center w-11 h-11 -mr-2 transition-colors duration-300",
              solid ? "text-charcoal" : "text-white"
            )}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-nav"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden overflow-hidden bg-white border-t border-line"
          >
            <nav
              className="px-5 sm:px-8 py-6 pb-8"
              aria-label="Mobile navigation"
            >
              <div className="flex flex-col">
                {NAV_LINKS.map((link, i) => {
                  const active =
                    link.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(link.href);
                  return (
                    <motion.div
                      key={link.href}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.02 + i * 0.03, duration: 0.3 }}
                    >
                      <Link
                        href={link.href}
                        onClick={() => setOpen(false)}
                        className={cn(
                          "flex items-center justify-between py-4 text-[0.8rem] tracking-[0.16em] uppercase border-b border-line/70 transition-colors",
                          active ? "text-purple font-medium" : "text-charcoal/70"
                        )}
                      >
                        <span>{link.label}</span>
                        {active && (
                          <span className="w-1.5 h-1.5 rounded-full bg-purple" aria-hidden="true" />
                        )}
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
              <div className="mt-8 flex flex-col gap-3">
                <a
                  href={buildWhatsAppLink(WHATSAPP_MESSAGES.general)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary w-full justify-center"
                >
                  WhatsApp Us
                </a>
                <a
                  href={BRAND.phoneHref}
                  className="btn-outline w-full justify-center"
                >
                  <Phone className="w-4 h-4" aria-hidden="true" />
                  Call {BRAND.phoneDisplay}
                </a>
              </div>
              <p className="mt-6 text-[0.72rem] tracking-[0.05em] text-charcoal/65">
                {BRAND.location}
              </p>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}


