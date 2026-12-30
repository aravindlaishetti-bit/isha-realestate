"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, User, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BRAND, NAV_LINKS } from "@/lib/constants";
import { DEFAULT_WHATSAPP_HREF } from "@/lib/whatsapp";
import { getSafeBrowserClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

interface HeaderProps {
  phoneHref?: string;
  phoneDisplay?: string;
  whatsappHref?: string;
}

export function Header({
  phoneHref = BRAND.phoneHref,
  phoneDisplay = BRAND.phoneDisplay,
  whatsappHref = DEFAULT_WHATSAPP_HREF,
}: HeaderProps = {}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) setOpen(false);
    };
    const onPopState = () => setOpen(false);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    window.addEventListener("popstate", onPopState);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("popstate", onPopState);
    };
  }, [open]);

  useEffect(() => {
    const supabase = getSafeBrowserClient();
    if (!supabase) return;
    let active = true;

    supabase.auth.getUser().then(({ data }) => {
      if (active) setIsLoggedIn(Boolean(data.user));
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsLoggedIn(Boolean(session?.user));
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-line shadow-[0_1px_12px_rgba(23,59,99,0.04)]">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-8 xl:px-12">
        <div className="flex h-[72px] lg:h-[84px] items-center justify-between gap-3">
          {/* Brand */}
          <Link
            href="/"
            className="flex items-center gap-3 shrink-0"
            aria-label="ISHA REALESTATE home"
            onClick={() => setOpen(false)}
          >
            <span className="font-serif-display text-[2rem] leading-none tracking-[0.04em] text-charcoal">
              <span className="text-gold-text">I</span>SHA
            </span>
            <span className="h-7 w-px bg-line-dark" aria-hidden="true" />
            <span className="hidden sm:flex flex-col leading-none">
              <span className="text-[0.62rem] font-semibold tracking-[0.26em] uppercase text-navy">
                Realestate
              </span>
              <span className="mt-1 text-[0.54rem] tracking-[0.18em] uppercase text-muted">
                Hyderabad
              </span>
            </span>
          </Link>

          {/* Desktop navigation */}
          <nav
            className="hidden lg:flex items-center gap-4 xl:gap-6"
            aria-label="Primary navigation"
          >
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative py-2 text-[0.68rem] xl:text-[0.72rem] font-semibold tracking-[0.1em] xl:tracking-[0.12em] uppercase transition-colors duration-200 whitespace-nowrap",
                    active ? "text-navy" : "text-charcoal/75 hover:text-navy"
                  )}
                >
                  {link.label}
                  <span
                    className={cn(
                      "absolute left-0 -bottom-0.5 h-[2px] bg-gold transition-all duration-300",
                      active ? "w-full" : "w-0"
                    )}
                    aria-hidden="true"
                  />
                </Link>
              );
            })}
          </nav>

          {/* Desktop auth & WhatsApp CTAs */}
          <div className="hidden lg:flex items-center gap-3 xl:gap-4 shrink-0">
            {isLoggedIn ? (
              <Link
                href="/account"
                className={cn(
                  "inline-flex items-center gap-1.5 text-[0.72rem] font-semibold tracking-[0.1em] uppercase transition-colors",
                  isActive("/account") ? "text-navy" : "text-charcoal/80 hover:text-navy"
                )}
              >
                <User className="w-3.5 h-3.5" aria-hidden="true" />
                Account
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#C6A15B] text-[#171717] text-[0.7rem] font-semibold tracking-[0.08em] uppercase hover:bg-[#D4B675] transition-colors"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#C6A15B] text-[#171717] text-[0.7rem] font-semibold tracking-[0.08em] uppercase hover:bg-[#D4B675] transition-colors"
                >
                  Register
                </Link>
              </>
            )}
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat with ISHA REALESTATE on WhatsApp (opens in a new tab)"
              className="inline-flex items-center justify-center w-11 h-11 rounded-xl overflow-hidden hover:opacity-90 transition-opacity"
            >
              <Image src="/images/whatsapp-icon.webp" alt="WhatsApp" width={44} height={44} className="w-full h-full object-contain" />

            </a>
          </div>

          {/* Mobile actions */}
          <div className="flex lg:hidden items-center gap-2">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat with ISHA REALESTATE on WhatsApp (opens in a new tab)"
              className="inline-flex items-center justify-center w-11 h-11 rounded-xl overflow-hidden hover:opacity-90 transition-opacity"
            >
              <Image src="/images/whatsapp-icon.webp" alt="WhatsApp" width={44} height={44} className="w-full h-full object-contain" />
              
            </a>
            <button
              type="button"
              className="inline-flex items-center justify-center w-11 h-11 text-charcoal"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-nav"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-nav"
            initial={reduce ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="lg:hidden fixed inset-x-0 top-[72px] bottom-0 z-50 overflow-y-auto overscroll-contain bg-white border-t border-line"
          >
            <nav className="px-5 sm:px-8 py-5 pb-10 min-h-full" aria-label="Mobile navigation">
              {NAV_LINKS.map((link) => {
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center justify-between py-3.5 text-[0.76rem] font-semibold tracking-[0.12em] uppercase border-b border-line transition-colors",
                      active ? "text-navy" : "text-charcoal/75"
                    )}
                  >
                    <span>{link.label}</span>
                    {active && (
                      <span className="w-1.5 h-1.5 rounded-full bg-gold" aria-hidden="true" />
                    )}
                  </Link>
                );
              })}

              <div className="mt-5 grid grid-cols-2 gap-3">
                {isLoggedIn ? (
                  <Link
                    href="/account"
                    onClick={() => setOpen(false)}
                    className="col-span-2 btn-outline w-full"
                  >
                    <User className="w-4 h-4" aria-hidden="true" />
                    My Account
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setOpen(false)}
                      className="btn-secondary w-full !px-4"
                    >
                      Login
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setOpen(false)}
                      className="btn-secondary w-full !px-4"
                    >
                      Register
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}






