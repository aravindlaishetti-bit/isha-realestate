import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CheckCircle2, MapPin } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { EnquiryForm } from "@/components/ui/EnquiryForm";
import { SiteVisitForm } from "@/components/ui/SiteVisitForm";
import { PropertyGallery } from "@/components/properties/PropertyGallery";
import { AVAILABILITY_LABELS } from "@/lib/properties";
import { getPublishedPropertyBySlug } from "@/lib/data/properties";
import { BRAND } from "@/lib/constants";
import { buildPropertyWhatsAppMessage } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const property = await getPublishedPropertyBySlug(slug);
  if (!property) {
    return { title: "Property Not Found", robots: { index: false, follow: false } };
  }
  const description =
    property.description.slice(0, 160) ||
    `${property.title} in ${property.location}. Enquire with ISHA REALESTATE for details and site visits.`;

  return {
    title: property.title,
    description,
    alternates: { canonical: `/properties/${property.slug}` },
    openGraph: {
      type: "website",
      title: `${property.title} | ISHA REALESTATE`,
      description,
      url: `/properties/${property.slug}`,
      images: property.images[0]
        ? [{ url: property.images[0], alt: property.title }]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: property.title,
      description,
      images: property.images[0] ? [property.images[0]] : undefined,
    },
  };
}

export default async function PropertyDetailPage({ params }: Props) {
  const { slug } = await params;
  const property = await getPublishedPropertyBySlug(slug);

  // Drafts/unpublished properties are never returned by getPublishedPropertyBySlug.
  if (!property) {
    notFound();
  }

  const waMessage = buildPropertyWhatsAppMessage(property.title, property.slug);
  const isSold = property.status === "sold";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: property.title,
    description: property.description || `${property.title} in ${property.location}`,
    url: `${BRAND.siteUrl}/properties/${property.slug}`,
    image: property.images.map((img) =>
      img.startsWith("/") ? `${BRAND.siteUrl}${img}` : img
    ),
    address: {
      "@type": "PostalAddress",
      streetAddress: property.address || property.location,
      addressLocality: property.location,
      addressRegion: "Telangana",
      addressCountry: "IN",
    },
    offers: {
      "@type": "Offer",
      availability:
        property.status === "available"
          ? "https://schema.org/InStock"
          : property.status === "sold"
            ? "https://schema.org/SoldOut"
            : "https://schema.org/PreOrder",
      ...(property.priceValue !== null && property.priceValue !== undefined
        ? { price: property.priceValue, priceCurrency: "INR" }
        : {}),
      url: `${BRAND.siteUrl}/properties/${property.slug}`,
    },
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="pt-10 sm:pt-14 pb-12 sm:pb-16 bg-navy text-white on-dark">
        <Container>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8 text-[0.74rem] tracking-[0.14em] uppercase text-white/70">
            <Link
              href="/lands"
              className="inline-flex items-center gap-2 hover:text-gold transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Back to All Lands
            </Link>
            <Link href="/properties" className="hover:text-gold transition-colors">
              Properties &amp; Title Guidance
            </Link>
          </div>
          <p className="eyebrow-gold mb-4 flex items-center gap-3">
            <span className="inline-block h-px w-8 bg-gold" aria-hidden="true" />
            {property.type}
          </p>
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div>
              <h1 className="font-serif-display text-4xl sm:text-5xl md:text-6xl leading-[1.05] text-white max-w-4xl">
                {property.title}
              </h1>
              <p className="mt-5 flex items-start gap-2 text-[0.98rem] text-white/80">
                <MapPin className="w-4 h-4 text-gold mt-1 shrink-0" aria-hidden="true" />
                <span>
                  {property.location}
                  {property.address ? ` · ${property.address}` : ""}
                </span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {property.price && (
                <div className="bg-white/10 border border-gold/40 px-5 py-3">
                  <span className="block text-[0.62rem] tracking-[0.18em] uppercase text-gold mb-0.5">
                    Price
                  </span>
                  <span className="font-serif-display text-2xl text-white">{property.price}</span>
                </div>
              )}
              <span
                className={`inline-flex px-4 py-2.5 text-[0.72rem] font-semibold tracking-[0.14em] uppercase ${
                  property.status === "available"
                    ? "bg-gold text-charcoal"
                    : "bg-white text-navy"
                }`}
              >
                {AVAILABILITY_LABELS[property.status]}
              </span>
            </div>
          </div>
        </Container>
      </section>

      <section className="section-padding bg-white">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            <div className="lg:col-span-7 space-y-12">
              <PropertyGallery images={property.images} title={property.title} />

              <div>
                <p className="eyebrow mb-5 flex items-center gap-3">
                  <span className="inline-block h-px w-8 bg-gold-text" aria-hidden="true" />
                  Property Description
                </p>
                <h2 className="font-serif-display text-3xl sm:text-4xl text-charcoal mb-6">
                  About this property.
                </h2>
                {property.description ? (
                  <p className="text-[1rem] leading-[1.95] text-muted whitespace-pre-line">
                    {property.description}
                  </p>
                ) : (
                  <p className="text-[1rem] leading-[1.95] text-muted">
                    Contact ISHA REALESTATE on WhatsApp or phone for a detailed walkthrough and available property documents.
                  </p>
                )}

                {property.highlights.length > 0 && (
                  <div className="mt-10 pt-8 border-t border-line">
                    <h3 className="text-[0.72rem] font-semibold tracking-[0.18em] uppercase text-navy mb-5">
                      Highlights
                    </h3>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {property.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-[0.92rem] leading-[1.7] text-muted">
                          <CheckCircle2 className="w-4 h-4 text-gold-text mt-1 shrink-0" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              <Reveal delay={0.05}>
                <div className="bg-white border border-line p-7 sm:p-8 lg:sticky lg:top-28">
                  <p className="text-[0.68rem] font-semibold tracking-[0.2em] uppercase text-navy mb-6">
                    At a Glance
                  </p>
                  <dl className="space-y-0 divide-y divide-line">
                    <div className="py-3.5 flex items-baseline justify-between gap-4">
                      <dt className="text-[0.8rem] text-muted">Price</dt>
                      <dd className="text-[0.95rem] font-semibold text-charcoal text-right">
                        {property.price || "On enquiry"}
                      </dd>
                    </div>
                    {property.address && (
                      <div className="py-3.5 flex items-baseline justify-between gap-4">
                        <dt className="text-[0.8rem] text-muted shrink-0">Address</dt>
                        <dd className="text-[0.86rem] text-charcoal text-right">{property.address}</dd>
                      </div>
                    )}
                    <div className="py-3.5 flex items-baseline justify-between gap-4">
                      <dt className="text-[0.8rem] text-muted">Location</dt>
                      <dd className="text-[0.88rem] text-charcoal text-right">{property.location}</dd>
                    </div>
                    <div className="py-3.5 flex items-baseline justify-between gap-4">
                      <dt className="text-[0.8rem] text-muted">Land Size</dt>
                      <dd className="text-[0.88rem] text-charcoal text-right">
                        {property.landSize || property.area || "On enquiry"}
                      </dd>
                    </div>
                    <div className="py-3.5 flex items-baseline justify-between gap-4">
                      <dt className="text-[0.8rem] text-muted">Land Type</dt>
                      <dd className="text-[0.88rem] text-charcoal text-right">{property.landType || property.type}</dd>
                    </div>
                    <div className="py-3.5 flex items-baseline justify-between gap-4">
                      <dt className="text-[0.8rem] text-muted">Availability</dt>
                      <dd className="text-[0.88rem] font-medium text-navy text-right">
                        {AVAILABILITY_LABELS[property.status]}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-7 space-y-3">
                    <WhatsAppButton
                      label={isSold ? "Enquire About Similar Properties" : "Enquire on WhatsApp"}
                      message={waMessage}
                      className="w-full"
                    />
                    <Link href="#property-enquiry" className="btn-outline w-full">
                      Send Enquiry
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>

                  <p className="mt-6 text-[0.72rem] leading-[1.75] text-muted">
                    Details shown are based on information made available at the
                    time of listing. Please verify all information independently
                    and obtain legal verification from a qualified property
                    lawyer before making any decision.
                  </p>
                </div>
              </Reveal>
            </div>
          </div>
        </Container>
      </section>

      {/* Property-specific enquiry + site visit */}
      <section id="property-enquiry" className="section-padding bg-surface scroll-mt-24" aria-labelledby="property-enquiry-heading">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-start">
            <div className="bg-white border border-line p-6 sm:p-9">
              <p className="eyebrow mb-4 flex items-center gap-3">
                <span className="inline-block h-px w-8 bg-gold-text" aria-hidden="true" />
                Property Enquiry
              </p>
              <h2 id="property-enquiry-heading" className="font-serif-display text-3xl sm:text-4xl text-charcoal mb-3">
                Enquire about {property.title}
              </h2>
              <p className="text-[0.9rem] leading-[1.8] text-muted mb-8">
                Your enquiry is saved for our team and opened in WhatsApp with this property&apos;s details pre-filled.
              </p>
              <EnquiryForm
                intent="buy"
                idPrefix={`prop-${property.slug}`}
                defaultLocation={property.location}
                propertyTitle={property.title}
              />
            </div>
            <div className="bg-white border border-line p-6 sm:p-9">
              <p className="eyebrow mb-4 flex items-center gap-3">
                <span className="inline-block h-px w-8 bg-gold-text" aria-hidden="true" />
                Schedule a Visit
              </p>
              <h2 className="font-serif-display text-3xl sm:text-4xl text-charcoal mb-3">
                Book a site visit.
              </h2>
              <p className="text-[0.9rem] leading-[1.8] text-muted mb-8">
                Choose your preferred date and time. Our team will confirm the visit schedule with you.
              </p>
              <SiteVisitForm
                idPrefix={`visit-${property.slug}`}
                defaultProperty={`${property.title} (${property.location})`}
              />
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}
