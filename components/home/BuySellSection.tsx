import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SafeImage } from "@/components/ui/SafeImage";

const PANELS = [
  {
    eyebrow: "Buy Land",
    title: "Looking for your next piece of land?",
    description:
      "Share your preferred area or mandal, land type, approximate size, and budget. We'll assist with enquiries and help arrange a site visit.",
    href: "/buy-land",
    cta: "Explore Buy Land",
    image: "/images/indian-village-aerial.jpg",
    imageAlt:
      "Aerial view of an Indian village surrounded by rice fields â€” illustrative agricultural landscape",
  },
  {
    eyebrow: "Sell Land",
    title: "Planning to sell your land?",
    description:
      "Tell us about your land's location, type, and approximate size. We'll guide you through the enquiry process with clear communication.",
    href: "/sell-land",
    cta: "Explore Sell Land",
    image: "/images/golden-hour-farmland.jpg",
    imageAlt:
      "Indian countryside with greenery and a waterbody at sunset â€” illustrative regional landscape",
  },
];

export function BuySellSection() {
  return (
    <section className="section-padding bg-surface" aria-labelledby="buy-sell-heading">
      <Container>
        <Reveal>
          <p className="eyebrow mb-5 flex items-center gap-3">
            <span className="inline-block h-px w-8 bg-gold-text" aria-hidden="true" />
            How We Can Help
          </p>
          <h2
            id="buy-sell-heading"
            className="font-serif-display text-4xl sm:text-5xl md:text-[3.4rem] leading-[1.06] text-charcoal max-w-2xl"
          >
            Whether you&apos;re buying
            <span className="block italic text-gold-text">or selling.</span>
          </h2>
          <p className="mt-5 text-[0.98rem] leading-[1.9] text-muted max-w-2xl">
            Straightforward assistance for both buyers and sellers in Hyderabad
            and surrounding regions.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-7 lg:gap-9">
          {PANELS.map((panel, i) => (
            <Reveal key={panel.href} delay={i * 0.08}>
              <article className="group h-full flex flex-col bg-white border border-line overflow-hidden transition-all duration-300 hover:border-gold hover:shadow-[0_16px_44px_rgba(23,59,99,0.08)]">
                <div className="relative aspect-[16/9] overflow-hidden bg-navy">
                  <SafeImage
                    src={panel.image}
                    alt={panel.imageAlt}
                    fill
                    className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    fallbackClassName="bg-navy"
                  />
<span className="absolute bottom-4 left-5 bg-white px-3 py-1.5 text-[0.65rem] font-semibold tracking-[0.18em] uppercase text-navy">
                    {panel.eyebrow}
                  </span>
                </div>
                <div className="flex flex-col flex-1 p-7 sm:p-9">
                  <h3 className="font-serif-display text-3xl sm:text-4xl leading-[1.12] text-charcoal">
                    {panel.title}
                  </h3>
                  <p className="mt-4 text-[0.95rem] leading-[1.9] text-muted flex-1">
                    {panel.description}
                  </p>
                  <Link
                    href={panel.href}
                    className="mt-7 inline-flex items-center gap-2 text-[0.75rem] font-semibold tracking-[0.12em] uppercase text-navy hover:text-gold-text transition-colors self-start"
                  >
                    {panel.cta}
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
