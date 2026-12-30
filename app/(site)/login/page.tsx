import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { Container } from "@/components/ui/Container";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Login",
  description: "Sign in to your ISHA REALESTATE account.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/login" },
};

export default function LoginPage() {
  return (
    <main className="min-h-[calc(100svh-5rem)] bg-surface flex items-center py-10 sm:py-14 lg:py-16">
      <Container>
        <div className="w-full max-w-[460px] mx-auto">
          <div className="text-center mb-7 sm:mb-9">
            <div className="mb-5 flex justify-center">
              <Image src="/images/isha-logo.png" alt="ISHA REALESTATE" width={1089} height={1089} className="h-20 w-20 object-contain" priority />
            </div>
            <p className="eyebrow mb-3 sm:mb-4 flex items-center justify-center gap-3">
              <span className="inline-block h-px w-7 sm:w-8 bg-gold-text" aria-hidden="true" />
              Customer Account
              <span className="inline-block h-px w-7 sm:w-8 bg-gold-text" aria-hidden="true" />
            </p>

            <h1 className="font-serif-display text-3xl sm:text-4xl lg:text-5xl leading-tight text-charcoal">
              Welcome back.
            </h1>

            <p className="mt-3 text-sm sm:text-[0.95rem] leading-relaxed text-muted max-w-sm mx-auto">
              Sign in to manage your ISHA REALESTATE account.
            </p>
          </div>

          <div className="w-full bg-white border border-line rounded-xl p-5 sm:p-7 md:p-8 shadow-[0_8px_30px_rgba(23,59,99,0.06)]">
            <Suspense fallback={<p className="text-sm text-muted text-center">Loading...</p>}>
              <LoginForm />
            </Suspense>
          </div>
        </div>
      </Container>
    </main>
  );
}



