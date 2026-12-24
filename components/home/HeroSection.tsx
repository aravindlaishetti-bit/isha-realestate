"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { SafeImage } from "@/components/ui/SafeImage";

const EASE = [0.22, 1, 0.36, 1] as const;

export function HeroSection() {
  const reduce = useReducedMotion();

  const fadeUp = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 30 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.9, ease: EASE, delay },
        };

  return (
    <section
      className="relative min-h-[100svh] flex items-end overflow-hidden bg-[#2C2830]"
      aria-label="Introduction"
    >
      {/* Background media */}
      <div className="absolute inset-0" aria-hidden="true">
        {/* Cinematic fallback base (visible when no image/video is available) */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_65%_35%,_#7A6A8A_0%,_#4A3F55_28%,_#332D38_60%,_#2C2830_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(107,88,124,0.22)_0%,transparent_45%,rgba(44,40,48,0.25)_100%)]" />
        {/* Subtle texture lines for a premium fallback feel */}
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, #fff 0, #fff 1px, transparent 1px, transparent 120px), repeating-linear-gradient(0deg, #fff 0, #fff 1px, transparent 1px, transparent 120px)",
          }}
        />

        {/* Poster image (shows when video missing/unloaded) */}
        <SafeImage
          src="/images/hyderabad-open-plots.jpg"
          alt="Aerial view of open agricultural plots and an approach road on the outskirts of Hyderabad — illustrative regional landscape"
          fill
          priority
          className="object-cover"
          sizes="100vw"
          fallbackClassName="bg-transparent"
          missingHint="Add hyderabad-open-plots.jpg to public/images"
        />

        {/* Overlays for readability */}
        <div className="absolute inset-0 bg-charcoal/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/75 via-charcoal/20 to-charcoal/15" />
        <div className="absolute inset-0 bg-gradient-to-r from-charcoal/50 via-charcoal/10 to-transparent" />
      </div>

      {/* Content */}
      <div className="relative z-10 w-full mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-12 pb-16 sm:pb-20 lg:pb-24 pt-32">
        <div className="max-w-4xl">
          <motion.p
            className="flex items-center gap-4 text-[0.72rem] sm:text-[0.75rem] font-medium tracking-[0.32em] uppercase text-white/75 mb-7"
            {...fadeUp(0.15)}
          >
            <span className="inline-block h-px w-10 bg-purple" />
            ISHA REALESTATE <span className="text-purple/70" aria-hidden="true">·</span> Hyderabad
          </motion.p>

          <motion.h1
            className="font-serif-display text-[2.75rem] leading-[0.95] sm:text-6xl md:text-7xl lg:text-[5.5rem] xl:text-[6.5rem] tracking-[-0.02em] text-white"
            {...fadeUp(0.3)}
          >
            <span className="block">Explore Properties.</span>
            <span className="block text-white/85 italic mt-1 sm:mt-2">
              Find Your Place.
            </span>
          </motion.h1>

          <motion.p
            className="mt-8 max-w-xl text-[0.98rem] sm:text-[1.08rem] leading-[1.9] text-white/78"
            {...fadeUp(0.5)}
          >
            Discover property opportunities with guidance and a personal
            approach from ISHA REALESTATE.
          </motion.p>

          <motion.div
            className="mt-10 flex flex-col sm:flex-row gap-4"
            {...fadeUp(0.65)}
          >
            <Link href="/properties" className="btn-purple">
              Explore Properties
            </Link>
            <Link href="/site-visit" className="btn-outline-light">
              Book a Site Visit
            </Link>
          </motion.div>
        </div>

        {/* Bottom bar */}
        <motion.div
          className="mt-16 sm:mt-20 flex items-end justify-between gap-8 border-t border-white/15 pt-6"
          {...(reduce
            ? {}
            : {
                initial: { opacity: 0 },
                animate: { opacity: 1 },
                transition: { duration: 1, delay: 1 },
              })}
        >
          <div className="hidden sm:flex items-center gap-8 text-[0.65rem] tracking-[0.2em] uppercase text-white/50">
            <span>Property Guidance</span>
            <span className="w-1 h-1 rounded-full bg-purple/70" aria-hidden="true" />
            <span>Site Visits</span>
            <span className="w-1 h-1 rounded-full bg-purple/70" aria-hidden="true" />
            <span>Hyderabad, Telangana</span>
          </div>
          <a
            href="#mist-reveal"
            className="inline-flex items-center gap-3 text-[0.68rem] tracking-[0.22em] uppercase text-white/65 hover:text-white transition-colors group ml-auto sm:ml-0"
          >
            <span>Scroll</span>
            <span className="flex items-center justify-center w-10 h-10 border border-white/25 rounded-full group-hover:border-white/60 transition-colors">
              <ArrowDown className="w-4 h-4 animate-bounce" aria-hidden="true" />
            </span>
          </a>
        </motion.div>
      </div>
    </section>
  );
}

