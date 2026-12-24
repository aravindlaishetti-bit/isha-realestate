import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";

const values = [
  {
    title: "Personal Assistance",
    description:
      "Every enquiry is handled with care and attention, so you feel supported throughout your property journey.",
  },
  {
    title: "Property Information",
    description:
      "We share available property details clearly, helping you understand your options before taking the next step.",
  },
  {
    title: "Site Visit Coordination",
    description:
      "We help arrange site visits so you can experience the property and its surroundings firsthand.",
  },
  {
    title: "Transparent Communication",
    description:
      "Honest, straightforward conversations — so you always know where things stand.",
  },
  {
    title: "Customer-Focused Guidance",
    description:
      "Your needs come first. We listen, understand, and guide you toward the right decision for you.",
  },
];

export function AboutSection() {
  return (
    <section className="section-padding bg-white" aria-labelledby="about-heading">
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Left */}
          <div className="lg:col-span-5">
            <Reveal>
              <p className="eyebrow mb-5 flex items-center gap-3">
                <span className="inline-block h-px w-8 bg-purple" aria-hidden="true" />
                About ISHA REALESTATE
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <h2
                id="about-heading"
                className="font-serif-display text-4xl sm:text-5xl md:text-[3.4rem] leading-[1.08] tracking-[-0.02em] text-charcoal"
              >
                Property decisions
                <span className="block italic text-charcoal/80">deserve clarity.</span>
              </h2>
            </Reveal>
            <Reveal delay={0.15}>
              <p className="mt-7 text-[1rem] sm:text-[1.05rem] leading-[1.95] text-charcoal/65 max-w-md">
                ISHA REALESTATE is a Hyderabad-based real estate consultancy
                built around a simple belief: finding the right property should
                feel clear, informed, and personal.
              </p>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="mt-5 text-[1rem] leading-[1.95] text-charcoal/65 max-w-md">
                We take the time to understand what you&apos;re looking for and
                guide you with the information and support you need to move
                forward with confidence.
              </p>
            </Reveal>
            <Reveal delay={0.25}>
              <div className="mt-10">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 text-[0.75rem] font-semibold tracking-[0.16em] uppercase text-charcoal hover:text-purple transition-colors group"
                >
                  Learn More About Us
                  <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                </Link>
              </div>
            </Reveal>

            <Reveal delay={0.3}>
              <div className="mt-14 hidden lg:block">
                <div className="w-px h-24 bg-gradient-to-b from-purple/60 to-transparent" aria-hidden="true" />
              </div>
            </Reveal>
          </div>

          {/* Right - values */}
          <div className="lg:col-span-7">
            <div className="divide-y divide-line border-t border-b border-line">
              {values.map((value, index) => (
                <Reveal key={value.title} delay={0.05 * index}>
                  <div className="py-7 sm:py-8 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 group">
                    <div className="sm:col-span-1">
                      <span className="font-serif-display text-lg text-purple/70">
                        0{index + 1}
                      </span>
                    </div>
                    <div className="sm:col-span-4">
                      <h3 className="text-[1rem] font-medium text-charcoal tracking-[0.01em]">
                        {value.title}
                      </h3>
                    </div>
                    <div className="sm:col-span-7">
                      <p className="text-[0.92rem] leading-[1.85] text-charcoal/65">
                        {value.description}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

