"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface SafeImageProps extends Omit<ImageProps, "onError"> {
  fallbackClassName?: string;
  fallbackLabel?: string;
  /** Small note shown when the asset is missing (useful for local setup). */
  missingHint?: string;
}

/**
 * Renders a Next.js Image with a graceful fallback when the asset is missing.
 * This allows the site to ship before Gemini-generated assets are added.
 */
export function SafeImage({
  fallbackClassName,
  fallbackLabel,
  missingHint,
  className,
  alt,
  ...props
}: SafeImageProps) {
  const [error, setError] = useState(false);

  if (error) {
    return (
      <div
        className={cn(
          "absolute inset-0 bg-[#D9D4DD] flex items-center justify-center overflow-hidden",
          fallbackClassName
        )}
        role="img"
        aria-label={alt}
      >
        {/* Subtle decorative frame */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="absolute inset-6 sm:inset-10 border border-white/10" />
          <div className="absolute top-1/2 left-0 right-0 h-px bg-white/5" />
          <div className="absolute top-0 bottom-0 left-1/2 w-px bg-white/5" />
        </div>
        <div className="relative text-center px-6">
          {fallbackLabel ? (
            <span className="block font-serif-display text-2xl sm:text-3xl md:text-4xl text-white/35 tracking-wide [text-shadow:0_1px_12px_rgba(44,40,48,0.25)]">
              {fallbackLabel}
            </span>
          ) : null}
          {missingHint ? (
            <span className="mt-4 block text-[0.62rem] tracking-[0.18em] uppercase text-white/30 [text-shadow:0_1px_8px_rgba(44,40,48,0.25)]">
              {missingHint}
            </span>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <Image
      {...props}
      alt={alt}
      className={className}
      onError={() => setError(true)}
    />
  );
}
