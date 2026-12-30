"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isValidEmail, normalizeEmail } from "@/lib/utils";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError(null);

    const normalizedEmail = normalizeEmail(email);
    if (!isValidEmail(normalizedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(normalizedEmail, {
        redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
      });

      if (resetError) {
        setError("Unable to send a reset email right now. Please try again in a moment.");
        return;
      }

      setSent(true);
    } catch {
      setError("Unable to connect to authentication service. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="space-y-6">
        <div className="flex items-start gap-2.5 p-4 bg-gold-soft/60 border border-gold/40 text-[0.9rem] leading-[1.75] text-navy" role="status">
          <CheckCircle2 className="w-5 h-5 mt-0.5 shrink-0 text-gold-text" aria-hidden="true" />
          <div>
            <p className="font-semibold">Check your email</p>
            <p className="mt-1 text-muted">
              If an account exists for <span className="text-charcoal font-medium">{normalizeEmail(email)}</span>, a password reset link has been sent. Open the link to set a new password.
            </p>
          </div>
        </div>
        <p className="text-[0.82rem] leading-[1.75] text-muted">
          Didn&apos;t receive it? Check your spam folder, confirm the email address is correct, and try again. The link expires for security.
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <button type="button" onClick={() => setSent(false)} className="btn-outline w-full">
            Try another email
          </button>
          <Link href="/login" className="btn-primary w-full">
            Back to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {error && (
        <div className="flex items-start gap-2.5 p-4 border border-error/30 text-[0.86rem] leading-[1.7] text-error" role="alert">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <p>{error}</p>
        </div>
      )}

      <div>
        <label htmlFor="forgot-email" className="field-label">
          Email Address <span className="text-gold-text" aria-hidden="true">*</span>
        </label>
        <input
          id="forgot-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="field-input"
          placeholder="you@example.com"
        />
      </div>

      <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-60 disabled:cursor-not-allowed">
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            Sending reset link...
          </>
        ) : (
          "Send Reset Link"
        )}
      </button>

      <p className="text-center text-[0.86rem] text-muted pt-2">
        Remembered your password?{" "}
        <Link href="/login" className="font-semibold text-navy hover:text-gold-text underline decoration-gold/50 underline-offset-4">
          Sign in
        </Link>
      </p>
    </form>
  );
}
