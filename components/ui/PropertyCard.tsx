import Link from "next/link";
import { ArrowUpRight, MapPin, MessageCircle } from "lucide-react";
import type { Property } from "@/lib/properties";
import { AVAILABILITY_LABELS } from "@/lib/properties";
import { buildPropertyWhatsAppMessage, buildWhatsAppLink } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import { SafeImage } from "./SafeImage";

interface PropertyCardProps {
  property: Property;
}

export function PropertyCard({ property }: PropertyCardProps) {
  const image = property.images[0];
  const detailHref = `/properties/${property.slug}`;
  const waHref = buildWhatsAppLink(
    buildPropertyWhatsAppMessage(property.title, property.slug)
  );

  const availabilityStyles =
    property.status === "sold"
      ? "bg-charcoal/90 text-white"
      : property.status === "coming-soon"
        ? "bg-gold text-charcoal"
        : "bg-navy text-white";

  return (
    <article className="group flex flex-col h-full bg-white border border-line transition-all duration-300 hover:border-gold hover:shadow-[0_16px_44px_rgba(23,59,99,0.08)]">
      <Link
        href={detailHref}
        className="relative block aspect-[4/3] overflow-hidden bg-surface"
        aria-label={`View details for ${property.title}`}
      >
        {image ? (
          <SafeImage
            src={image}
            alt={`${property.title} - ${property.location}`}
            fill
            className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            fallbackLabel={property.title}
          />
        ) : (
          <div className="absolute inset-0 bg-surface flex flex-col items-center justify-center px-6 text-center border-b border-line">
            <span className="text-[0.64rem] tracking-[0.22em] uppercase text-gold-text font-semibold mb-2">
              {property.type}
            </span>
            <span className="font-serif-display text-2xl text-muted">
              Image coming soon
            </span>
          </div>
        )}
        <div className="absolute top-4 left-4 flex flex-wrap gap-2">
          <span className="inline-flex bg-white/95 px-3 py-1.5 text-[0.62rem] font-semibold tracking-[0.14em] uppercase text-navy">
            {property.type}
          </span>
        </div>
        <div className="absolute top-4 right-4">
          <span
            className={cn(
              "inline-flex px-3 py-1.5 text-[0.62rem] font-semibold tracking-[0.14em] uppercase",
              availabilityStyles
            )}
          >
            {AVAILABILITY_LABELS[property.status]}
          </span>
        </div>
      </Link>

      <div className="flex flex-col flex-1 p-6 sm:p-7">
        <p className="flex items-center gap-1.5 text-[0.78rem] text-muted mb-2">
          <MapPin className="w-3.5 h-3.5 text-gold-text shrink-0" aria-hidden="true" />
          <span className="truncate">{property.location}</span>
        </p>
        <h3 className="font-serif-display text-2xl sm:text-[1.7rem] leading-[1.15] text-charcoal">
          <Link href={detailHref} className="hover:text-navy transition-colors">
            {property.title}
          </Link>
        </h3>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[0.82rem] text-muted">
          {(property.area || property.landSize) && (
            <span>
              <span className="text-charcoal/50 mr-1.5">Size</span>
              {property.area || property.landSize}
            </span>
          )}
          {property.price && (
            <span>
              <span className="text-charcoal/50 mr-1.5">Price</span>
              <span className="font-semibold text-charcoal">{property.price}</span>
            </span>
          )}
          {!property.area && !property.price && (
            <span className="italic">Details available on enquiry</span>
          )}
        </div>

        <div className="mt-auto pt-6">
          <div className="pt-5 border-t border-line flex items-center justify-between gap-4">
            <Link
              href={detailHref}
              className="inline-flex items-center gap-1.5 text-[0.74rem] font-semibold tracking-[0.12em] uppercase text-navy hover:text-gold-text transition-colors"
            >
              View Details
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Enquire about ${property.title} on WhatsApp (opens in a new tab)`}
              className="inline-flex items-center gap-1.5 text-[0.72rem] font-medium tracking-[0.08em] uppercase text-muted hover:text-navy transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
              WhatsApp
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
