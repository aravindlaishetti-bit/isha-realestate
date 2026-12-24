import Link from "next/link";
import { Container } from "@/components/ui/Container";

export default function NotFound() {
  return (
    <main className="min-h-[70vh] flex items-center bg-white pt-28">
      <Container className="py-20">
        <div className="max-w-2xl">
          <p className="eyebrow mb-5 flex items-center gap-3">
            <span className="inline-block h-px w-8 bg-purple" aria-hidden="true" />
            Page Not Found
          </p>
          <h1 className="font-serif-display text-5xl sm:text-6xl md:text-7xl leading-[1.0] tracking-[-0.02em] text-charcoal">
            This page
            <span className="block italic text-charcoal/75">doesn&apos;t exist.</span>
          </h1>
          <p className="mt-7 text-[1rem] leading-[1.9] text-charcoal/65 max-w-lg">
            The page you&apos;re looking for may have been moved or is no longer
            available. Let&apos;s get you back on track.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row gap-4">
            <Link href="/" className="btn-primary">
              Go to Homepage
            </Link>
            <Link href="/properties" className="btn-outline">
              Explore Properties
            </Link>
          </div>
        </div>
      </Container>
    </main>
  );
}

