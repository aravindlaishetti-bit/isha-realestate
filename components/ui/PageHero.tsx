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
  imageAlt = "Illustrative Indian regional property landscape",
  align = "left",
}: PageHeroProps) {
  return (
    <section className="relative pt-32 sm:pt-36 lg:pt-40 pb-16 sm:pb-20 lg:pb-24 bg-charcoal text-white overflow-hidden">
      <div className="absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,_#6B6272_0%,_#3D3542_50%,_#2C2830_100%)]" />
        <SafeImage
          src={image}
          alt={imageAlt}
          fill
          priority
          className="object-cover"
          sizes="100vw"
          fallbackClassName="bg-[radial-gradient(ellipse_at_50%_30%,_#6B6272_0%,_#3D3542_50%,_#2C2830_100%)]"
        />
        <div className="absolute inset-0 bg-charcoal/50" />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/60 via-charcoal/20 to-charcoal/20" />
      </div>
      <Container className="relative z-10">
        <div className={align === "center" ? "max-w-3xl mx-auto text-center" : "max-w-3xl"}>
          <p className={`eyebrow-purple mb-6 flex items-center gap-3 text-white/75 ${align === "center" ? "justify-center" : ""}`}>
            <span className="inline-block h-px w-8 bg-purple" aria-hidden="true" />
            {eyebrow}
            {align === "center" && <span className="inline-block h-px w-8 bg-purple" aria-hidden="true" />}
          </p>
          <h1 className="font-serif-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl leading-[1.02] tracking-[-0.02em] text-white">
            {title}
          </h1>
          {description && (
            <p className={`mt-7 text-[1rem] sm:text-[1.08rem] leading-[1.9] text-white/72 max-w-2xl ${align === "center" ? "mx-auto" : ""}`}>
              {description}
            </p>
          )}
        </div>
      </Container>
    </section>
  );
}

