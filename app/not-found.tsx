import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { BRAND } from "@/lib/constants";

export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col bg-white">
      <header className="border-b border-line">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 py-6">
          <Link
            href="/"
            className="inline-flex items-center gap-3"
            aria-label="ISHA REALESTATE home"
          >
            <span className="font-serif-display text-[2rem] leading-none tracking-[0.04em] text-charcoal">
              <span className="text-gold-text">I</span>SHA
            </span>
            <span className="h-7 w-px bg-line-dark" aria-hidden="true" />
            <span className="flex flex-col leading-none">
              <span className="text-[0.62rem] font-semibold tracking-[0.26em] uppercase text-navy">
                Realestate
              </span>
              <span className="mt-1 text-[0.54rem] tracking-[0.18em] uppercase text-muted">
                {BRAND.location}
              </span>
            </span>
          </Link>
        </div>
      </header>
      <div className="flex-1 flex items-center pt-12 pb-20">
        <Container className="py-12">
          <div className="max-w-2xl">
            <p className="eyebrow mb-5 flex items-center gap-3">
              <span className="inline-block h-px w-8 bg-gold-text" aria-hidden="true" />
              Page Not Found
            </p>
            <h1 className="font-serif-display text-5xl sm:text-6xl md:text-7xl leading-[1.02] text-charcoal">
              This page
              <span className="block italic text-gold-text">doesn&apos;t exist.</span>
            </h1>
            <p className="mt-7 text-[1rem] leading-[1.9] text-muted max-w-lg">
              The page you&apos;re looking for may have been moved, unpublished, or
              is no longer available. Let&apos;s get you back on track.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row flex-wrap gap-4">
              <Link href="/" className="btn-primary">
                Go to Homepage
              </Link>
              <Link href="/lands" className="btn-outline">
                Browse All Lands
              </Link>
              <Link href="/contact" className="btn-outline">
                Contact Us
              </Link>
            </div>
          </div>
        </Container>
      </div>
    </main>
  );
}
