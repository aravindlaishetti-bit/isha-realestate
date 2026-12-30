import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Set New Password",
  description: "Set a new password for your ISHA REALESTATE account.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/reset-password" },
};

export default function ResetPasswordPage() {
  return (
    <main className="bg-surface min-h-[70vh] flex items-center py-16 sm:py-24">
      <Container>
        <div className="max-w-[520px] mx-auto">
          <div className="text-center mb-10">
            <p className="eyebrow mb-4 flex items-center justify-center gap-3">
              <span className="inline-block h-px w-8 bg-gold-text" aria-hidden="true" />
              New Password
              <span className="inline-block h-px w-8 bg-gold-text" aria-hidden="true" />
            </p>
            <h1 className="font-serif-display text-4xl sm:text-5xl text-charcoal">
              Choose a new password.
            </h1>
            <p className="mt-4 text-[0.95rem] leading-[1.85] text-muted">
              Enter and confirm your new password below.
            </p>
          </div>
          <div className="bg-white border border-line p-6 sm:p-9 shadow-[0_8px_30px_rgba(23,59,99,0.04)]">
            <ResetPasswordForm />
          </div>
        </div>
      </Container>
    </main>
  );
}
