"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SafeImage } from "@/components/ui/SafeImage";

export function HeroSection() {
  return (
    <section
      className="relative min-h-[480px] sm:min-h-[560px] lg:min-h-[620px] xl:min-h-[650px] flex items-center overflow-hidden bg-forest on-dark"
      aria-label="Introduction"
    >
      <div className="absolute inset-0 z-0" aria-hidden="true">
        <SafeImage
          src="/images/hyderabad-open-plots.jpg"
          alt="Aerial view of agricultural farmlands and a roadway on the outskirts of Hyderabad, Telangana — illustrative regional landscape"
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
          fallbackClassName="bg-forest"
        />
      </div>

      <div
        className="absolute inset-0 z-[5] pointer-events-none"
        style={{
          background:
            "linear-gradient(90deg, rgba(9,43,34,0.76) 0%, rgba(9,43,34,0.52) 46%, rgba(9,43,34,0.14) 100%), linear-gradient(180deg, rgba(9,43,34,0.12) 0%, rgba(9,43,34,0.08) 60%, rgba(9,43,34,0.42) 100%)",
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 pt-16 pb-20 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-28">
        <div className="max-w-3xl">
          <p className="mb-6 flex items-center gap-3 text-[0.68rem] sm:text-[0.72rem] font-bold tracking-[0.22em] uppercase text-champagne [text-shadow:0_2px_10px_rgba(0,0,0,0.5)]">
            <span className="inline-block h-px w-9 bg-gold" aria-hidden="true" />
            ISHA REALESTATE <span className="text-gold">&bull;</span> HYDERABAD, TELANGANA
          </p>

          <h1 className="font-serif-display text-[2.45rem] leading-[1.04] sm:text-5xl md:text-6xl lg:text-[4.25rem] xl:text-[4.6rem] tracking-[-0.03em] text-white [text-shadow:0_3px_16px_rgba(0,0,0,0.55)]">
            Your Land.
            <span className="block text-champagne mt-1 sm:mt-1.5">
              Your Legacy.
            </span>
          </h1>

          <p className="mt-6 sm:mt-7 max-w-xl text-[0.95rem] sm:text-[1.05rem] leading-[1.85] text-white/90 [text-shadow:0_2px_10px_rgba(0,0,0,0.5)]">
            ISHA REALESTATE assists you with land buying and selling enquiries,
            site visits, location information, and document guidance across
            Hyderabad and surrounding regions of Telangana.
          </p>

          <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row gap-3.5 sm:gap-4">
            <Link href="/properties" className="btn-primary">
              Explore Properties
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link href="/#site-visit" className="btn-outline-light">
              Book a Site Visit
            </Link>
          </div>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-10 border-t border-white/20 bg-forest/30">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 py-4 flex flex-wrap items-center justify-center sm:justify-start gap-x-6 gap-y-3 text-[0.64rem] sm:text-[0.7rem] font-semibold tracking-[0.16em] uppercase text-champagne">
          <span>Hyderabad, Telangana</span>
          <span className="text-gold">&bull;</span>
          <span>Buy &amp; Sell Land</span>
          <span className="text-gold">&bull;</span>
          <span>Site Visit Assistance</span>
        </div>
      </div>
    </section>
  );
}
