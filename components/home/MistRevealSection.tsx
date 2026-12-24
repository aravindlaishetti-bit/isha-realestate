"use client";

import { useEffect, useRef } from "react";
import { SafeImage } from "@/components/ui/SafeImage";

export function MistRevealSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const mistRef = useRef<HTMLDivElement>(null);
  const revealRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const mist = mistRef.current;
    const reveal = revealRef.current;
    const text = textRef.current;
    const line = lineRef.current;
    if (!section || !mist || !reveal || !text || !line) return;

    const reduce =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      // Static fallback: show revealed state
      mist.style.opacity = "0";
      reveal.style.transform = "scale(1)";
      text.style.opacity = "1";
      return;
    }

    let ctx: { revert: () => void } | undefined;
    let cancelled = false;

    (async () => {
      const gsapMod = await import("gsap");
      const stMod = await import("gsap/ScrollTrigger");
      if (cancelled) return;
      const gsap = gsapMod.gsap;
      const ScrollTrigger = stMod.ScrollTrigger;
      gsap.registerPlugin(ScrollTrigger);

      ctx = gsap.context(() => {
        gsap.set(text, { opacity: 0, y: 30 });
        gsap.set(line, { scaleX: 0, transformOrigin: "left center" });
        gsap.set(reveal, { scale: 1.06 });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "+=140%",
            scrub: 1.1,
            pin: true,
            anticipatePin: 1,
          },
        });

        tl.to(
          mist,
          {
            opacity: 0,
            scale: 1.04,
            ease: "none",
            duration: 1,
          },
          0
        );
        tl.to(
          reveal,
          { scale: 1, ease: "none", duration: 1 },
          0
        );
        tl.to(
          text,
          { opacity: 1, y: 0, ease: "power2.out", duration: 0.35 },
          0.35
        );
        tl.to(
          line,
          { scaleX: 1, ease: "power2.out", duration: 0.4 },
          0.45
        );
      }, section);
    })();

    return () => {
      cancelled = true;
      if (ctx) ctx.revert();
    };
  }, []);

  return (
    <section
      id="mist-reveal"
      ref={sectionRef}
      className="relative bg-charcoal text-white overflow-hidden"
      aria-label="Property reveal"
    >
      <div className="relative h-[100svh] min-h-[620px] w-full overflow-hidden">
        {/* Revealed image (bottom layer) */}
        <div ref={revealRef} className="absolute inset-0 will-change-transform">
          <SafeImage
            src="/images/telangana-green-fields.jpg"
            alt="Green fields and hills near Suryapet, Telangana, India — illustrative regional landscape"
            fill
            className="object-cover"
            sizes="100vw"
            fallbackClassName="bg-[radial-gradient(ellipse_at_50%_40%,_#9A8FA5_0%,_#6B587C_28%,_#443C4C_58%,_#2C2830_100%)]"
            fallbackLabel="Regional Property Landscapes"
            missingHint="Add telangana-green-fields.jpg to public/images"
          />
          {/* Decorative land-plot suggestion (only meaningful as fallback ambiance) */}
          <div className="absolute inset-0 pointer-events-none opacity-20" aria-hidden="true">
            <div className="absolute left-[10%] top-[20%] w-[35%] h-[25%] border border-white/40" />
            <div className="absolute left-[48%] top-[30%] w-[28%] h-[30%] border border-white/30" />
            <div className="absolute left-[18%] top-[55%] w-[40%] h-[18%] border border-white/25" />
          </div>
        </div>

        {/* Mist image (top layer) */}
        <div ref={mistRef} className="absolute inset-0 will-change-[opacity,transform]">
          <SafeImage
            src="/images/misty-hyderabad-fields.jpg"
            alt="Misty sunrise over a vibrant green field in Hyderabad, India — illustrative regional landscape"
            fill
            className="object-cover"
            sizes="100vw"
            fallbackClassName="bg-[radial-gradient(ellipse_at_50%_45%,_#F3F0F5_0%,_#D9D4DD_28%,_#8A8490_60%,_#4A454F_100%)]"
            fallbackLabel="The Mist"
            missingHint="Add misty-hyderabad-fields.jpg to public/images"
          />
          {/* Soft mist veil to enhance effect even when image loads */}
          <div className="absolute inset-0 bg-white/20 mix-blend-screen" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.18)_0%,rgba(255,255,255,0.04)_50%,rgba(255,255,255,0.12)_100%)]" />
        </div>

        {/* Readability overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/55 via-charcoal/10 to-charcoal/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-charcoal/30 via-transparent to-transparent" />

        {/* Text overlay */}
        <div className="absolute inset-0 flex items-end">
          <div className="w-full mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-12 pb-14 sm:pb-20 lg:pb-24">
            <div ref={textRef} className="max-w-2xl">
              <p className="eyebrow-purple mb-5 flex items-center gap-3 text-white/80">
                <span className="inline-block h-px w-8 bg-purple" aria-hidden="true" />
                The Reveal
              </p>
              <h2 className="font-serif-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl leading-[1.0] tracking-[-0.02em] text-white">
                Every great decision
                <span className="block italic text-white/85">begins with clarity.</span>
              </h2>
              <div
                ref={lineRef}
                className="mt-8 h-px w-28 bg-purple origin-left"
                aria-hidden="true"
              />
              <p className="mt-6 text-[0.95rem] sm:text-[1.05rem] leading-[1.9] text-white/72 max-w-lg">
                See the bigger picture. Explore property opportunities with a
                perspective that brings confidence to every step.
              </p>
            </div>
          </div>
        </div>

        {/* Corner label */}
        <div className="absolute top-28 sm:top-32 right-5 sm:right-8 lg:right-12">
          <p className="text-[0.6rem] tracking-[0.28em] uppercase text-white/45 [writing-mode:vertical-rl] rotate-180 hidden sm:block">
            Hyderabad, Telangana
          </p>
        </div>
      </div>
    </section>
  );
}

