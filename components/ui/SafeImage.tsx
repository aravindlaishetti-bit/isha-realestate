"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface SafeImageProps extends Omit<ImageProps, "onError"> {
  fallbackClassName?: string;
  fallbackLabel?: string;
}

function isSupabaseOrLocalSrc(src: ImageProps["src"]): boolean {
  if (typeof src !== "string") return true;
  if (src.startsWith("/")) return true;
  if (src.startsWith("data:") || src.startsWith("blob:")) return true;
  try {
    const url = new URL(src);
    return url.protocol === "https:" && url.hostname.endsWith(".supabase.co");
  } catch {
    return false;
  }
}

/**
 * Renders a Next.js Image with a graceful neutral fallback if an asset fails to load.
 * External URLs outside *.supabase.co use a native <img> so admin-entered links on
 * other hosts never trigger Next.js next/image remotePatterns runtime errors.
 */
export function SafeImage({
  fallbackClassName,
  fallbackLabel,
  className,
  alt,
  src,
  fill,
  width,
  height,
  style,
  priority,
  sizes,
  onLoad,
  ...rest
}: SafeImageProps) {
  const [error, setError] = useState(false);

  if (error) {
    return (
      <div
        className={cn(
          "absolute inset-0 bg-navy flex items-center justify-center overflow-hidden",
          fallbackClassName
        )}
        role="img"
        aria-label={alt}
      >
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="absolute inset-6 sm:inset-10 border border-white/15" />
        </div>
        {fallbackLabel ? (
          <span className="relative text-center font-serif-display text-2xl sm:text-3xl text-white/60 px-6">
            {fallbackLabel}
          </span>
        ) : null}
      </div>
    );
  }

  if (!isSupabaseOrLocalSrc(src)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src as string}
        alt={alt}
        sizes={sizes}
        width={!fill ? (width as number | undefined) : undefined}
        height={!fill ? (height as number | undefined) : undefined}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
        referrerPolicy="no-referrer"
        onLoad={onLoad as React.ReactEventHandler<HTMLImageElement>}
        onError={() => setError(true)}
        className={className}
        style={
          fill
            ? { position: "absolute", inset: 0, width: "100%", height: "100%", ...style }
            : style
        }
      />
    );
  }

  return (
    <Image
      {...rest}
      src={src}
      fill={fill}
      width={width}
      height={height}
      style={style}
      priority={priority}
      sizes={sizes}
      onLoad={onLoad}
      alt={alt}
      className={className}
      onError={() => setError(true)}
    />
  );
}
