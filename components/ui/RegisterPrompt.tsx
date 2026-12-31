"use client";

import { useEffect, useState } from "react";
import { X, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";

const STORAGE_KEY = "isha_register_prompt_seen_v1";

export default function RegisterPrompt() {
  const [visible, setVisible] = useState(false);
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (localStorage.getItem(STORAGE_KEY)) return;

    const timer = window.setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, "true");
      setVisible(true);
    }, 4000);

    return () => window.clearTimeout(timer);
  }, []);

  const closePopup = () => {
    localStorage.setItem(STORAGE_KEY, "true");
    setVisible(false);
  };

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const cleanName = name.trim();
    const cleanMobile = mobile.replace(/\D/g, "");

    if (cleanName.length < 2) {
      setError("Please enter your full name.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/customer/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: cleanName,
          phone: cleanMobile,
        }),
      });

      const data = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(data.message || data.error || "Registration failed. Please try again.");
      }

      localStorage.setItem(STORAGE_KEY, "true");
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/45 px-4 py-6 backdrop-blur-[3px]"
      onClick={closePopup}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="isha-register-title"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[390px] animate-in zoom-in-95 fade-in duration-300 overflow-hidden rounded-2xl border border-[#E8D8AA] bg-white shadow-2xl"
      >
        <div className="h-1.5 w-full bg-gradient-to-r from-[#092B22] via-[#C5A45B] to-[#092B22]" />

        <button
          type="button"
          onClick={closePopup}
          aria-label="Close registration popup"
          className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200"
        >
          <X size={17} />
        </button>

        <div className="px-6 pb-6 pt-7 sm:px-7">
          <div className="mx-auto flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border-2 border-[#E8D8AA] bg-[#092B22] shadow-md">
            <img
              src="/images/isha-logo.png"
              alt="ISHA REALESTATE"
              className="h-full w-full object-contain"
            />
          </div>

          <p className="mt-3 text-center text-[10px] font-bold tracking-[3px] text-[#8A6A30]">
            ISHA REALESTATE
          </p>

          {success ? (
            <div className="pt-4 text-center">
              <CheckCircle2 className="mx-auto text-green-600" size={42} />
              <h2 className="mt-3 text-xl font-bold text-[#092B22]">
                Registration successful!
              </h2>
              <p className="mt-2 text-sm text-gray-600">
                You can now login to your account.
              </p>
              <a
                href="/login"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#092B22] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0D382B]"
              >
                Login Now <ArrowRight size={16} />
              </a>
            </div>
          ) : (
            <>
              <h2
                id="isha-register-title"
                className="mt-3 text-center text-xl font-bold text-[#092B22]"
              >
                Join ISHA REALESTATE
              </h2>
              <p className="mt-2 text-center text-sm leading-5 text-gray-500">
                Register with your name and mobile number to explore properties.
              </p>

              <form onSubmit={handleRegister} className="mt-5 space-y-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    autoComplete="name"
                    maxLength={80}
                    required
                    className="h-11 w-full rounded-lg border border-gray-200 px-3 text-sm text-gray-800 outline-none transition focus:border-[#C5A45B] focus:ring-2 focus:ring-[#E8D8AA]/30"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    placeholder="Enter 10-digit mobile number"
                    autoComplete="tel-national"
                    maxLength={10}
                    required
                    className="h-11 w-full rounded-lg border border-gray-200 px-3 text-sm text-gray-800 outline-none transition focus:border-[#C5A45B] focus:ring-2 focus:ring-[#E8D8AA]/30"
                  />
                </div>

                {error && (
                  <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#092B22] px-4 text-sm font-semibold text-white transition hover:bg-[#0D382B] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Registering...
                    </>
                  ) : (
                    <>
                      Register Now <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>

              <p className="mt-3 text-center text-[10px] text-gray-400">
                Your property journey starts here.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
