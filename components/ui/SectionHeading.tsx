import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  heading: React.ReactNode;
  description?: React.ReactNode;
  align?: "left" | "center";
  light?: boolean;
  className?: string;
  headingClassName?: string;
  headingId?: string;
}

export function SectionHeading({
  eyebrow,
  heading,
  description,
  align = "left",
  light = false,
  className,
  headingClassName,
  headingId,
}: SectionHeadingProps) {
  return (
    <div className={cn(align === "center" && "text-center mx-auto", className)}>
      {eyebrow && (
        <p
          className={cn(
            "mb-5 flex items-center gap-3",
            align === "center" && "justify-center",
            light ? "eyebrow-gold" : "eyebrow"
          )}
        >
          <span
            className={cn(
              "inline-block h-px w-8",
              light ? "bg-gold" : "bg-gold-text"
            )}
            aria-hidden="true"
          />
          {eyebrow}
        </p>
      )}
      <h2
        id={headingId}
        className={cn(
          "font-serif-display text-4xl sm:text-5xl md:text-[3.4rem] leading-[1.06] tracking-[-0.015em] text-balance",
          light ? "text-white" : "text-charcoal",
          headingClassName
        )}
      >
        {heading}
      </h2>
      {description && (
        <p
          className={cn(
            "mt-5 text-[0.98rem] sm:text-[1.05rem] leading-[1.9] max-w-2xl",
            light ? "text-white/75" : "text-muted",
            align === "center" && "mx-auto"
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
