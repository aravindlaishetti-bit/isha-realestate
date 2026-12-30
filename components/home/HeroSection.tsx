"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUpRight, MapPin } from "lucide-react";
import { SafeImage } from "@/components/ui/SafeImage";

const EASE = [0.22, 1, 0.36, 1] as const;

export function HeroSection() {
  const reduce = useReducedMotion();
  const fadeUp = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 26 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.75, ease: EASE, delay },
        };

  return (
    <section
      className="relative min-h-[86svh] sm:min-h-[90svh] flex items-end overflow-hidden bg-navy on-dark"
      aria-label="Introduction"
    >
      <div className="absolute inset-0 z-0" aria-hidden="true">
        <SafeImage
          src="/images/hyderabad-open-plots.jpg"
          alt="Aerial view of rural farmlands and a roadway on the outskirts of Hyderabad Ã¢â‚¬â€ illustrative regional landscape"
          fill
          priority
          className="object-cover"
          sizes="100vw"
          fallbackClassName="bg-navy"
        />
</div>

      {/* Premium cinematic navy overlay for readable text */}
      <div
        className="absolute inset-0 z-[5] pointer-events-none"
        style={{
          background: "linear-gradient(90deg, rgba(10,25,43,0.62) 0%, rgba(10,25,43,0.38) 55%, rgba(10,25,43,0.12) 100%), linear-gradient(180deg, rgba(10,25,43,0.18) 0%, rgba(10,25,43,0.12) 45%, rgba(10,25,43,0.42) 100%)"
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 pt-24 pb-14 sm:pb-16 lg:pb-20">
        <div className="max-w-3xl">
          <motion.p
            className="eyebrow-gold mb-6 flex items-center gap-3 [text-shadow:0_2px_10px_rgba(0,0,0,0.85)]"
            {...fadeUp(0.1)}
          >
            <span className="inline-block h-px w-8 bg-gold" aria-hidden="true" />
            ISHA REALESTATE <span aria-hidden="true">&middot;</span> Hyderabad, Telangana
          </motion.p>

          <motion.h1
            className="font-serif-display text-[2.75rem] leading-[0.98] sm:text-6xl md:text-7xl lg:text-[5.25rem] tracking-[-0.015em] text-white [text-shadow:0_3px_14px_rgba(0,0,0,0.85)]"
            {...fadeUp(0.2)}
          >
            Your Land.
            <span className="block text-gold italic mt-1 sm:mt-2">
              Your Legacy.
            </span>
          </motion.h1>

          <motion.p
            className="mt-7 max-w-xl text-[1rem] sm:text-[1.1rem] leading-[1.9] text-white [text-shadow:0_2px_9px_rgba(0,0,0,0.85)]"
            {...fadeUp(0.35)}
          >
            ISHA REALESTATE assists you with land buying and selling enquiries,
            site visits, location information, and document guidance across
            Hyderabad and surrounding regions of Telangana.
          </motion.p>

          <motion.div
            className="mt-9 flex flex-col sm:flex-row gap-4"
            {...fadeUp(0.48)}
          >
            <Link href="/properties" className="btn-primary">
              Explore Properties
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link href="/#site-visit" className="btn-outline-light">
              Book a Site Visit
            </Link>
          </motion.div>
        </div>

        <motion.div
          className="mt-14 sm:mt-20 pt-6 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
          {...(reduce
            ? {}
            : {
                initial: { opacity: 0 },
                animate: { opacity: 1 },
                transition: { duration: 0.8, delay: 0.65 },
              })}
        >
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[0.68rem] tracking-[0.14em] uppercase text-white/60">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-gold" aria-hidden="true" />
              Hyderabad, Telangana
            </span>
            <span className="hidden sm:inline text-white/25" aria-hidden="true">|</span>
            <span>Buy &amp; Sell Land</span>
            <span className="hidden sm:inline text-white/25" aria-hidden="true">|</span>
            <span>Site Visit Assistance</span>
          </div>
          <a
            href="#featured"
            className="inline-flex items-center gap-2.5 text-[0.68rem] tracking-[0.18em] uppercase text-white/70 hover:text-gold transition-colors self-start sm:self-auto"
          >
            Scroll
            <span className="flex items-center justify-center w-9 h-9 border border-white/30 rounded-full">
              <ArrowDown className="w-4 h-4" aria-hidden="true" />
            </span>
          </a>
        </motion.div>
        <p className="mt-4 text-[0.66rem] text-white/45">
          
        </p>
      </div>
    </section>
  );
}












