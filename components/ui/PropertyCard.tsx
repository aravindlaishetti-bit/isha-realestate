import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import type { Property } from "@/lib/properties";
import { buildWhatsAppLink, WHATSAPP_MESSAGES } from "@/lib/whatsapp";
import { SafeImage } from "./SafeImage";

interface PropertyCardProps {
  property: Property;
}

export function PropertyCard({ property }: PropertyCardProps) {
  const image = property.images[0];

  return (
    <article className="group flex flex-col bg-white border border-line/80 transition-shadow duration-500 hover:shadow-[0_20px_60px_rgba(44,40,48,0.08)]">
      <Link
        href={`/properties/${property.slug}`}
        className="relative block aspect-[4/5] overflow-hidden bg-[#D9D4DD]"
        aria-label={`View details for ${property.title}`}
      >
        {image ? (
          <SafeImage
            src={image}
            alt={`${property.title} - ${property.location}`}
            fill
            className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            fallbackLabel={property.title}
          />
        ) : (
          <div className="absolute inset-0 bg-[#D9D4DD] flex items-center justify-center">
            <span className="px-6 text-center font-serif-display text-2xl text-charcoal/25 tracking-wide">
              {property.title}
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/25 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <div className="absolute top-5 left-5">
          <span className="inline-flex bg-white/92 backdrop-blur-sm px-3 py-1.5 text-[0.6rem] font-semibold tracking-[0.18em] uppercase text-charcoal">
            {property.type}
          </span>
        </div>
      </Link>

      <div className="flex flex-col flex-1 p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="flex items-center gap-1.5 text-[0.72rem] tracking-[0.08em] text-charcoal/65 mb-3">
              <MapPin className="w-3.5 h-3.5 text-purple" aria-hidden="true" />
              {property.location}
            </p>
            <h3 className="font-serif-display text-2xl sm:text-[1.7rem] leading-[1.15] tracking-[-0.01em] text-charcoal">
              <Link href={`/properties/${property.slug}`} className="hover:text-charcoal/75 transition-colors">
                {property.title}
              </Link>
            </h3>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[0.78rem] text-charcoal/65">
          {property.area && (
            <span>
              <span className="text-charcoal/40 mr-1.5">Area</span>
              {property.area}
            </span>
          )}
          {property.price && (
            <span>
              <span className="text-charcoal/40 mr-1.5">Price</span>
              {property.price}
            </span>
          )}
          {!property.area && !property.price && (
            <span className="text-charcoal/45 italic">
              Details available on enquiry
            </span>
          )}
        </div>

        <div className="mt-7 pt-5 border-t border-line flex items-center justify-between gap-4">
          <Link
            href={`/properties/${property.slug}`}
            className="inline-flex items-center gap-2 text-[0.72rem] font-semibold tracking-[0.16em] uppercase text-charcoal hover:text-purple transition-colors"
          >
            View Details
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
          <a
            href={buildWhatsAppLink(WHATSAPP_MESSAGES.propertyEnquiry(property.title))}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-[0.72rem] font-medium tracking-[0.1em] uppercase text-charcoal/65 hover:text-charcoal transition-colors"
          >
            Enquire
          </a>
        </div>
      </div>
    </article>
  );
}

