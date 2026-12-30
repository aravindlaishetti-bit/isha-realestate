import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SERVICES } from "@/lib/constants";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function ServicesOverviewSection() {
  return (
    <section className="section-padding bg-surface" aria-labelledby="services-overview-heading">
      <Container>
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-12">
          <Reveal>
            <SectionHeading
              eyebrow="Our Services"
              heading={
                <>
                  Practical assistance,
                  <span className="block italic text-gold-text">at every step.</span>
                </>
              }
              description="Clear, honest support for your property enquiries in Hyderabad and surrounding regions."
              className="max-w-2xl"
            />
          </Reveal>
          <Reveal delay={0.1} className="lg:pb-2">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 text-[0.74rem] font-semibold tracking-[0.12em] uppercase text-navy hover:text-gold-text transition-colors group"
            >
              All Services
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </Link>
          </Reveal>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
          {SERVICES.map((service, i) => (
            <Reveal key={service.title} delay={i * 0.04}>
              <div className="h-full bg-white border border-line p-6 sm:p-7 transition-colors hover:border-gold">
                <span className="font-serif-display text-xl text-gold-text">
                  0{i + 1}
                </span>
                <h3 className="mt-3 text-[1.02rem] font-semibold text-charcoal">
                  {service.title}
                </h3>
                <p className="mt-2.5 text-[0.88rem] leading-[1.8] text-muted">
                  {service.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
