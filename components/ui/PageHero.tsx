import { SafeImage } from "./SafeImage";
import { Container } from "./Container";

interface PageHeroProps {
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  image?: string;
  imageAlt?: string;
  align?: "left" | "center";
}

export function PageHero({
  eyebrow,
  title,
  description,
  image = "/images/hyderabad-open-plots.jpg",
  imageAlt = "Illustrative Indian regional landscape with open plots and a roadway",
  align = "left",
}: PageHeroProps) {
  return (
    <section className="relative pt-32 sm:pt-36 lg:pt-40 pb-16 sm:pb-20 lg:pb-24 bg-navy text-white overflow-hidden on-dark">
      <div className="absolute inset-0 z-0" aria-hidden="true">
        <SafeImage
          src={image}
          alt={imageAlt}
          fill
          priority
          className="object-cover"
          sizes="100vw"
          fallbackClassName="bg-navy"
        />
      </div>

      {/* Premium cinematic navy overlay for readable text */}
      <div
        className="absolute inset-0 z-[5] pointer-events-none"
        style={{
          background:
            "linear-gradient(90deg, rgba(10,25,43,0.62) 0%, rgba(10,25,43,0.38) 55%, rgba(10,25,43,0.12) 100%), linear-gradient(180deg, rgba(10,25,43,0.18) 0%, rgba(10,25,43,0.12) 45%, rgba(10,25,43,0.42) 100%)",
        }}
        aria-hidden="true"
      />

      <Container className="relative z-10">
        <div className={align === "center" ? "max-w-3xl mx-auto text-center" : "max-w-3xl"}>
          <p
            className={`eyebrow-gold mb-6 flex items-center gap-3 [text-shadow:0_2px_10px_rgba(0,0,0,0.85)] ${align === "center" ? "justify-center" : ""}`}
          >
            <span className="inline-block h-px w-8 bg-gold" aria-hidden="true" />
            {eyebrow}
          </p>

          <h1 className="font-serif-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl leading-[1.03] tracking-[-0.015em] text-white [text-shadow:0_3px_14px_rgba(0,0,0,0.9)]">
            {title}
          </h1>

          <div className="gold-rule mt-7" />

          {description && (
            <p
              className={`mt-6 text-[1rem] sm:text-[1.08rem] leading-[1.9] text-white [text-shadow:0_2px_9px_rgba(0,0,0,0.95)] max-w-2xl ${align === "center" ? "mx-auto" : ""}`}
            >
              {description}
            </p>
          )}
        </div>
      </Container>
    </section>
  );
}
