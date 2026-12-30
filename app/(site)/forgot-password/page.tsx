import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Forgot Password",
  description: "Reset your ISHA REALESTATE account password.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/forgot-password" },
};

export default function ForgotPasswordPage() {
  return (
    <main className="bg-surface min-h-[70vh] flex items-center py-16 sm:py-24">
      <Container>
        <div className="max-w-[520px] mx-auto">
          <div className="text-center mb-10">
            <p className="eyebrow mb-4 flex items-center justify-center gap-3">
              <span className="inline-block h-px w-8 bg-gold-text" aria-hidden="true" />
              Password Recovery
              <span className="inline-block h-px w-8 bg-gold-text" aria-hidden="true" />
            </p>
            <h1 className="font-serif-display text-4xl sm:text-5xl text-charcoal">
              Reset your password.
            </h1>
            <p className="mt-4 text-[0.95rem] leading-[1.85] text-muted">
              Enter your account email and we&apos;ll send a secure password reset link.
            </p>
          </div>
          <div className="bg-white border border-line p-6 sm:p-9 shadow-[0_8px_30px_rgba(23,59,99,0.04)]">
            <ForgotPasswordForm />
          </div>
        </div>
      </Container>
    </main>
  );
}
