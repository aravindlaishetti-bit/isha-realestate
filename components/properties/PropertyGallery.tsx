"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { SafeImage } from "@/components/ui/SafeImage";
import { cn } from "@/lib/utils";

interface PropertyGalleryProps {
  images: string[];
  title: string;
}

export function PropertyGallery({ images, title }: PropertyGalleryProps) {
  const [active, setActive] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const total = images.length;

  const prev = useCallback(() => {
    setActive((i) => (total > 0 ? (i - 1 + total) % total : 0));
  }, [total]);

  const next = useCallback(() => {
    setActive((i) => (total > 0 ? (i + 1) % total : 0));
  }, [total]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxOpen, prev, next]);

  if (total === 0) {
    return (
      <div className="aspect-[4/3] bg-surface border border-line flex flex-col items-center justify-center text-center p-8">
        <p className="eyebrow mb-3">Photographs</p>
        <p className="font-serif-display text-3xl text-muted">
          Property images available on request.
        </p>
        <p className="mt-3 text-[0.86rem] text-muted max-w-md">
          Contact us on WhatsApp to request current photos and arrange an in-person site visit.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="relative aspect-[4/3] bg-surface overflow-hidden group border border-line">
        <SafeImage
          src={images[active]}
          alt={`${title} — photograph ${active + 1} of ${total}`}
          fill
          priority
          className="object-cover"
          sizes="(max-width: 1024px) 100vw, 66vw"
          fallbackClassName="bg-navy"
          fallbackLabel={title}
        />
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label="Open full screen gallery"
          className="absolute bottom-4 right-4 inline-flex items-center gap-2 bg-white/95 text-navy px-3.5 py-2 text-[0.7rem] font-semibold tracking-[0.12em] uppercase hover:bg-navy hover:text-white transition-colors"
        >
          <Expand className="w-3.5 h-3.5" aria-hidden="true" />
          View Full Size
        </button>
        {total > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center bg-white/90 text-navy hover:bg-navy hover:text-white transition-colors"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next image"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center bg-white/90 text-navy hover:bg-navy hover:text-white transition-colors"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
            <span className="absolute top-4 left-4 bg-navy/85 text-white px-3 py-1 text-[0.7rem] font-medium tracking-wider">
              {active + 1} / {total}
            </span>
          </>
        )}
      </div>

      {total > 1 && (
        <div className="mt-3 grid grid-cols-4 sm:grid-cols-6 gap-2.5">
          {images.map((img, i) => (
            <button
              key={`${img}-${i}`}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show photograph ${i + 1}`}
              aria-pressed={i === active}
              className={cn(
                "relative aspect-[4/3] overflow-hidden border-2 transition-colors",
                i === active ? "border-gold" : "border-transparent opacity-70 hover:opacity-100"
              )}
            >
              <SafeImage
                src={img}
                alt={`${title} thumbnail ${i + 1}`}
                fill
                className="object-cover"
                sizes="120px"
                fallbackClassName="bg-navy"
              />
            </button>
          ))}
        </div>
      )}

      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${title} photo gallery`}
          className="fixed inset-0 z-[100] bg-charcoal/95 flex items-center justify-center p-4 sm:p-10"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close gallery"
            className="absolute top-5 right-5 w-11 h-11 flex items-center justify-center bg-white/10 text-white hover:bg-white/25 transition-colors"
          >
            <X className="w-6 h-6" aria-hidden="true" />
          </button>
          <div
            className="relative w-full max-w-5xl aspect-[4/3] max-h-[80vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <SafeImage
              src={images[active]}
              alt={`${title} — full size photograph ${active + 1}`}
              fill
              className="object-contain"
              sizes="100vw"
            />
            {total > 1 && (
              <>
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Previous image"
                  className="absolute left-2 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center bg-white/15 text-white hover:bg-white/30"
                >
                  <ChevronLeft className="w-6 h-6" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Next image"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center bg-white/15 text-white hover:bg-white/30"
                >
                  <ChevronRight className="w-6 h-6" aria-hidden="true" />
                </button>
                <p className="mt-3 text-center text-white/80 text-sm">
                  {active + 1} of {total}
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
