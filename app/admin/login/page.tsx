import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const metadata: Metadata = {
  title: "Admin Login",
  description: "Administrator sign in for ISHA REALESTATE.",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <main className="min-h-[100svh] bg-navy flex items-center justify-center py-8 sm:py-10 px-4">
      <Container>
        <div className="w-full max-w-[420px] mx-auto">
          <div className="text-center mb-6">
            <Link
              href="/"
              className="inline-flex items-center gap-2 mb-5"
              aria-label="ISHA REALESTATE home"
            >
              <Image
                src="/images/isha-logo.png"
                alt="ISHA REALESTATE"
                width={1089}
                height={1089}
                className="h-20 w-20 object-contain"
                priority
              />
            </Link>

            <p className="eyebrow-gold mb-2 flex items-center justify-center gap-3">
              <span className="inline-block h-px w-6 bg-gold" aria-hidden="true" />
              Secure Admin Access
              <span className="inline-block h-px w-6 bg-gold" aria-hidden="true" />
            </p>

            <h1 className="font-serif-display text-3xl sm:text-4xl text-white">
              Admin Sign In
            </h1>
          </div>

          <div className="w-full max-w-[400px] mx-auto bg-white border border-line rounded-xl p-5 sm:p-6 shadow-xl">
            <Suspense fallback={<p className="text-sm text-muted text-center">Loading...</p>}>
              <AdminLoginForm />
            </Suspense>
          </div>
        </div>
      </Container>
    </main>
  );
}




