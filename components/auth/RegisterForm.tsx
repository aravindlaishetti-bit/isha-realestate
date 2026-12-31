"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { cleanText, isValidPhone } from "@/lib/utils";

export function RegisterForm() {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [registered, setRegistered] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading || registered) return;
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
      const response = await fetch("/api/customer/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName: name, phone: cleanPhone }),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "Unable to create your account. Please try again.");
        return;
      }

      if (result.success) {
        localStorage.setItem("isha_register_prompt_seen_v1", "true");
      setRegistered(true);
      } else {
        setError("Unable to create your account. Please try again.");
      }
    } catch {
      setError("Unable to connect right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {registered ? (
        <div className="space-y-5">
          <div
            className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm leading-[1.7] text-green-800"
            role="status"
          >
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <p>Registration successful! You can now login.</p>
          </div>

          <p className="text-center text-[0.86rem] text-muted">
            Already registered?{" "}
            <Link
              href="/login"
              className="font-semibold text-navy hover:text-gold-text underline decoration-gold/50 underline-offset-4"
            >
              Sign in
            </Link>
          </p>
        </div>
      ) : (
        <>
          {error && (
            <div className="flex items-start gap-2.5 p-4 border border-error/30 text-[0.86rem] leading-[1.7] text-error" role="alert">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
              <p>{error}</p>
            </div>
          )}

          <div>
            <label htmlFor="reg-name" className="field-label">
              Full Name <span className="text-gold-text" aria-hidden="true">*</span>
            </label>
            <input
              id="reg-name"
              type="text"
              autoComplete="name"
              required
              maxLength={120}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="field-input"
              placeholder="Your full name"
            />
          </div>

          <div>
            <label htmlFor="reg-phone" className="field-label">
              Mobile Number <span className="text-gold-text" aria-hidden="true">*</span>
            </label>
            <input
              id="reg-phone"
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

          <p className="text-[0.76rem] leading-[1.75] text-muted">
            By creating an account, you agree to be contacted by ISHA REALESTATE regarding your property enquiries. See our{" "}
            <Link href="/privacy-policy" className="text-navy underline decoration-gold/50 underline-offset-4">
              Privacy Policy
            </Link>.
          </p>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                Creating account...
              </>
            ) : (
              "Create Account"
            )}
          </button>

          <p className="text-center text-[0.86rem] text-muted pt-2">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-navy hover:text-gold-text underline decoration-gold/50 underline-offset-4">
              Sign in
            </Link>
          </p>
        </>
      )}
    </form>
  );
}
