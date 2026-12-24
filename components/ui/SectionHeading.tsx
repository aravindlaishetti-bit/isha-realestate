import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  heading: React.ReactNode;
  description?: React.ReactNode;
  align?: "left" | "center";
  light?: boolean;
  className?: string;
  headingClassName?: string;
}

export function SectionHeading({
  eyebrow,
  heading,
  description,
  align = "left",
  light = false,
  className,
  headingClassName,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        align === "center" && "text-center mx-auto",
        className
      )}
    >
      {eyebrow && (
        <p className={cn("mb-5 flex items-center gap-3", align === "center" && "justify-center", light ? "eyebrow-purple" : "eyebrow")}>
          <span className={cn("inline-block h-px w-8", light ? "bg-purple/70" : "bg-purple")} aria-hidden="true" />
          {eyebrow}
          {align === "center" && (
            <span className={cn("inline-block h-px w-8", light ? "bg-purple/70" : "bg-purple")} aria-hidden="true" />
          )}
        </p>
      )}
      <h2
        className={cn(
          "font-serif-display text-4xl sm:text-5xl md:text-[3.5rem] lg:text-6xl leading-[1.06] tracking-[-0.02em] text-balance",
          light ? "text-white" : "text-charcoal",
          headingClassName
        )}
      >
        {heading}
      </h2>
      {description && (
        <p
          className={cn(
            "mt-6 text-base sm:text-[1.05rem] leading-[1.9] max-w-2xl",
            light ? "text-white/72" : "text-charcoal/65",
            align === "center" && "mx-auto"
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}

