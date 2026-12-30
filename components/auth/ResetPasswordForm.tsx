"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import { getSafeBrowserClient } from "@/lib/supabase/client";

export function ResetPasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(() => Boolean(getSafeBrowserClient()));
  const [hasSession, setHasSession] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const supabase = getSafeBrowserClient();
    if (!supabase) return;

    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setHasSession(Boolean(data.session));
      setChecking(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === "PASSWORD_RECOVERY" || session) {
        setHasSession(true);
        setChecking(false);
      }
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError(null);

    if (password.length < 8) return setError("Password must be at least 8 characters.");
    if (password !== confirm) return setError("Passwords do not match.");

    setLoading(true);
    try {
      const supabase = getSafeBrowserClient();
      if (!supabase) {
        setError("Authentication is not configured. Please try again later.");
        return;
      }

      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        setError("Could not update your password. The reset link may have expired — please request a new one.");
        return;
      }

      await supabase.auth.signOut();
      setDone(true);
      setTimeout(() => router.push("/login?reset=success"), 1200);
    } catch {
      setError("Unable to update password right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <div className="flex items-center gap-3 text-[0.9rem] text-muted">
        <Loader2 className="w-4 h-4 animate-spin text-gold-text" aria-hidden="true" />
        Verifying your reset link...
      </div>
    );
  }

  if (!hasSession) {
    return (
      <div className="space-y-5">
        <div className="flex items-start gap-2.5 p-4 border border-error/30 text-[0.86rem] leading-[1.7] text-error" role="alert">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <p>This password reset link is invalid, expired, or has already been used.</p>
        </div>
        <Link href="/forgot-password" className="btn-primary w-full">
          Request a New Reset Link
        </Link>
        <p className="text-center text-[0.86rem] text-muted">
          <Link href="/login" className="font-semibold text-navy hover:text-gold-text underline decoration-gold/50 underline-offset-4">
            Back to sign in
          </Link>
        </p>
      </div>
    );
  }

  if (done) {
    return (
      <div className="flex items-start gap-2.5 p-4 bg-gold-soft/60 border border-gold/40 text-[0.9rem] leading-[1.75] text-navy" role="status">
        <CheckCircle2 className="w-5 h-5 mt-0.5 shrink-0 text-gold-text" aria-hidden="true" />
        <div>
          <p className="font-semibold">Password updated</p>
          <p className="mt-1 text-muted">Redirecting you to sign in...</p>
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
        <label htmlFor="new-password" className="field-label">
          New Password <span className="text-gold-text" aria-hidden="true">*</span>
        </label>
        <div className="relative">
          <input
            id="new-password"
            type={show ? "text" : "password"}
            autoComplete="new-password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="field-input !pr-12"
            placeholder="At least 8 characters"
          />
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-muted hover:text-navy transition-colors"
            aria-label={show ? "Hide password" : "Show password"}
          >
            {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div>
        <label htmlFor="new-password-confirm" className="field-label">
          Confirm New Password <span className="text-gold-text" aria-hidden="true">*</span>
        </label>
        <input
          id="new-password-confirm"
          type={show ? "text" : "password"}
          autoComplete="new-password"
          required
          minLength={8}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          className="field-input"
          placeholder="Re-enter your new password"
        />
      </div>

      <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-60 disabled:cursor-not-allowed">
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            Updating password...
          </>
        ) : (
          "Update Password"
        )}
      </button>
    </form>
  );
}
