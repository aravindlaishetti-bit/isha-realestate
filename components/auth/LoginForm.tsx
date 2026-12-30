"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { cleanText, getSafeCustomerRedirectPath, isValidPhone } from "@/lib/utils";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = getSafeCustomerRedirectPath(searchParams.get("next"), "/account");

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const registered = searchParams.get("registered") === "1";

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;
    setError(null);

    const name = cleanText(fullName, 120).replace(/\s+/g, " ");
    const cleanPhone = phone.replace(/\D/g, "");

    if (name.length < 2) {
      setError("Please enter your full name.");
      return;
    }

    if (!isValidPhone(phone) || cleanPhone.length < 10 || cleanPhone.length > 15) {
      setError("Please enter a valid mobile number.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/customer/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName: name, phone: cleanPhone }),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "Unable to sign in. Please try again.");
        return;
      }

      router.replace(nextPath);
      router.refresh();
    } catch {
      setError("Unable to connect right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {registered && (
        <div className="flex items-start gap-2.5 p-4 bg-gold-soft/60 border border-gold/40 text-[0.86rem] leading-[1.7] text-navy" role="status">
          <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-gold-text" aria-hidden="true" />
          <p>Your account has been created. Please sign in using your name and mobile number.</p>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2.5 p-4 border border-error/30 text-[0.86rem] leading-[1.7] text-error" role="alert">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <p>{error}</p>
        </div>
      )}

      <div>
        <label htmlFor="login-name" className="field-label">
          Full Name <span className="text-gold-text" aria-hidden="true">*</span>
        </label>
        <input
          id="login-name"
          type="text"
          autoComplete="name"
          required
          maxLength={120}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="field-input"
          placeholder="Your registered full name"
        />
      </div>

      <div>
        <label htmlFor="login-phone" className="field-label">
          Mobile Number <span className="text-gold-text" aria-hidden="true">*</span>
        </label>
        <input
          id="login-phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="field-input"
          placeholder="+91 99911 17748"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="btn-primary w-full disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            Signing in...
          </>
        ) : (
          "Sign In"
        )}
      </button>

      <p className="text-center text-[0.86rem] text-muted pt-2">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-semibold text-navy hover:text-gold-text underline decoration-gold/50 underline-offset-4">
          Create one
        </Link>
      </p>
    </form>
  );
}


