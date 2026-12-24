import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, MapPin } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SafeImage } from "@/components/ui/SafeImage";
import { getPropertyBySlug, properties } from "@/lib/properties";
import { buildWhatsAppLink, WHATSAPP_MESSAGES } from "@/lib/whatsapp";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return properties.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const property = getPropertyBySlug(slug);
  if (!property) {
    return { title: "Property Not Found" };
  }
  return {
    title: property.title,
    description: property.description,
    alternates: { canonical: `/properties/${property.slug}` },
    openGraph: {
      title: `${property.title} | ISHA REALESTATE`,
      description: property.description,
      url: `/properties/${property.slug}`,
      images: property.images[0]
        ? [{ url: property.images[0], alt: property.title }]
        : undefined,
    },
  };
}

export default async function PropertyDetailPage({ params }: Props) {
  const { slug } = await params;
  const property = getPropertyBySlug(slug);

  if (!property) {
    notFound();
  }

  const heroImage = property.images[0];

  return (
    <main>
      {/* Hero */}
      <section className="relative pt-32 sm:pt-36 lg:pt-40 pb-16 sm:pb-20 bg-charcoal text-white overflow-hidden">
        <div className="absolute inset-0" aria-hidden="true">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,_#6B6272_0%,_#3D3542_50%,_#2C2830_100%)]" />
          {heroImage && (
            <SafeImage
              src={heroImage}
              alt={property.title}
              fill
              priority
              className="object-cover"
              sizes="100vw"
              fallbackClassName="bg-[radial-gradient(ellipse_at_50%_30%,_#6B6272_0%,_#3D3542_50%,_#2C2830_100%)]"
            />
          )}
          <div className="absolute inset-0 bg-charcoal/55" />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-charcoal/20 to-charcoal/20" />
        </div>
        <Container className="relative z-10">
          <Link
            href="/properties"
            className="inline-flex items-center gap-2 text-[0.72rem] tracking-[0.14em] uppercase text-white/70 hover:text-white transition-colors mb-10"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Properties
          </Link>
          <p className="eyebrow-purple mb-5 flex items-center gap-3 text-white/75">
            <span className="inline-block h-px w-8 bg-purple" aria-hidden="true" />
            {property.type}
          </p>
          <h1 className="font-serif-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl leading-[1.02] tracking-[-0.02em] text-white max-w-4xl">
            {property.title}
          </h1>
          <p className="mt-6 flex items-center gap-2 text-[0.95rem] text-white/75">
            <MapPin className="w-4 h-4 text-purple" aria-hidden="true" />
            {property.location}
          </p>
        </Container>
      </section>

      {/* Details */}
      <section className="section-padding bg-white">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            <div className="lg:col-span-7">
              <Reveal>
                <p className="eyebrow mb-5 flex items-center gap-3">
                  <span className="inline-block h-px w-8 bg-purple" aria-hidden="true" />
                  Property Details
                </p>
                <h2 className="font-serif-display text-3xl sm:text-4xl md:text-5xl leading-[1.1] tracking-[-0.02em] text-charcoal">
                  About this property.
                </h2>
                <p className="mt-7 text-[1rem] leading-[1.95] text-charcoal/65">
                  {property.description}
                </p>
              </Reveal>

              {property.highlights.length > 0 && (
                <Reveal delay={0.1}>
                  <div className="mt-10 pt-8 border-t border-line">
                    <h3 className="text-[0.72rem] font-semibold tracking-[0.18em] uppercase text-charcoal mb-5">
                      Highlights
                    </h3>
                    <ul className="space-y-3">
                      {property.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-3 text-[0.92rem] leading-[1.8] text-charcoal/65">
                          <span className="mt-2.5 w-4 h-px bg-purple shrink-0" aria-hidden="true" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              )}

              {property.images.length > 1 && (
                <Reveal delay={0.15}>
                  <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {property.images.slice(1).map((img, i) => (
                      <div key={img} className="relative aspect-[4/3] overflow-hidden bg-[#D9D4DD]">
                        <SafeImage
                          src={img}
                          alt={`${property.title} - view ${i + 2}`}
                          fill
                          className="object-cover"
                          sizes="(max-width: 640px) 100vw, 40vw"
                          fallbackLabel={property.title}
                        />
                      </div>
                    ))}
                  </div>
                </Reveal>
              )}
            </div>

            <div className="lg:col-span-5">
              <Reveal delay={0.1}>
                <div className="bg-white border border-line p-7 sm:p-8 lg:sticky lg:top-28">
                  <p className="text-[0.68rem] font-semibold tracking-[0.2em] uppercase text-charcoal mb-6">
                    At a Glance
                  </p>
                  <dl className="space-y-0 divide-y divide-line">
                    <div className="py-4 flex items-baseline justify-between gap-4">
                      <dt className="text-[0.8rem] text-charcoal/65">Location</dt>
                      <dd className="text-[0.88rem] text-charcoal text-right">{property.location}</dd>
                    </div>
                    <div className="py-4 flex items-baseline justify-between gap-4">
                      <dt className="text-[0.8rem] text-charcoal/65">Property Type</dt>
                      <dd className="text-[0.88rem] text-charcoal text-right">{property.type}</dd>
                    </div>
                    {property.area && (
                      <div className="py-4 flex items-baseline justify-between gap-4">
                        <dt className="text-[0.8rem] text-charcoal/65">Area</dt>
                        <dd className="text-[0.88rem] text-charcoal text-right">{property.area}</dd>
                      </div>
                    )}
                    {property.price && (
                      <div className="py-4 flex items-baseline justify-between gap-4">
                        <dt className="text-[0.8rem] text-charcoal/65">Price</dt>
                        <dd className="text-[0.88rem] text-charcoal text-right">{property.price}</dd>
                      </div>
                    )}
                    <div className="py-4 flex items-baseline justify-between gap-4">
                      <dt className="text-[0.8rem] text-charcoal/65">Status</dt>
                      <dd className="text-[0.88rem] text-charcoal text-right capitalize">
                        {property.status === "coming-soon" ? "Coming Soon" : property.status}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-8 space-y-3">
                    <a
                      href={buildWhatsAppLink(WHATSAPP_MESSAGES.propertyEnquiry(property.title))}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary w-full justify-center"
                    >
                      Enquire on WhatsApp
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </a>
                    <Link href="/site-visit" className="btn-outline w-full justify-center">
                      Book a Site Visit
                    </Link>
                  </div>

                  <p className="mt-6 text-[0.72rem] leading-[1.75] text-charcoal/65">
                    Details shown are based on information made available at the
                    time of listing. Please verify all information independently
                    before making any decision.
                  </p>
                </div>
              </Reveal>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}
