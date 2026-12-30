"use client";

import { useState } from "react";
import { AlertCircle, ArrowUpRight, CheckCircle2, Loader2, MessageCircle } from "lucide-react";
import { buildWhatsAppLink, buildContactMessage } from "@/lib/whatsapp";

interface FormData {
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  website: string;
}

interface FormErrors {
  name?: string;
  phone?: string;
  email?: string;
  subject?: string;
  message?: string;
}

const initial: FormData = {
  name: "",
  phone: "",
  email: "",
  subject: "",
  message: "",
  website: "",
};

function validate(data: FormData): FormErrors {
  const errors: FormErrors = {};
  if (data.name.trim().length < 2) errors.name = "Please enter your name.";
  const phone = data.phone.trim();
  if (!phone) errors.phone = "Please enter your phone number.";
  else if (!/^[0-9+\-\s()]{8,20}$/.test(phone) || phone.replace(/\D/g, "").length < 8)
    errors.phone = "Please enter a valid phone number.";
  const email = data.email.trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = "Please enter a valid email address.";
  if (data.subject.trim().length > 200) errors.subject = "Subject is too long.";
  if (!data.message.trim()) errors.message = "Please enter a message.";
  else if (data.message.length > 4000) errors.message = "Message is too long (max 4,000 characters).";
  return errors;
}

export function ContactForm() {
  const [data, setData] = useState<FormData>(initial);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<"idle" | "saved" | "wa-only" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const [waHref, setWaHref] = useState("");

  const onChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setData((d) => ({ ...d, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    if (status !== "idle") {
      setStatus("idle");
      setStatusMessage("");
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const nextErrors = validate(data);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setStatus("error");
      setStatusMessage("Please check the highlighted fields and try again.");
      return;
    }

    const url = buildWhatsAppLink(
      buildContactMessage({
        name: data.name.trim(),
        phone: data.phone.trim(),
        email: data.email.trim(),
        subject: data.subject.trim(),
        message: data.message.trim(),
      })
    );
    setWaHref(url);
    window.open(url, "_blank", "noopener,noreferrer");

    setSubmitting(true);
    setStatus("idle");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();

      if (res.ok && json.ok) {
        setStatus("saved");
        setStatusMessage(
          "Your message has been received by our team and opened in WhatsApp. Press Send in WhatsApp for the fastest response."
        );
      } else {
        setStatus("wa-only");
        setStatusMessage(
          `${json.error || "We couldn't save your message online right now."} Please send it directly in the WhatsApp window that opened.`
        );
      }
    } catch {
      setStatus("wa-only");
      setStatusMessage(
        "Network issue while saving — your message is ready in WhatsApp. Please press Send there, or use the link below."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <div className="hidden" aria-hidden="true">
        <label htmlFor="ct-website">Website</label>
        <input
          id="ct-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={data.website}
          onChange={onChange}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="ct-name" className="field-label">
            Name <span className="text-gold-text" aria-hidden="true">*</span>
          </label>
          <input
            id="ct-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            value={data.name}
            onChange={onChange}
            className="field-input"
            placeholder="Your full name"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "ct-name-error" : undefined}
          />
          {errors.name && (
            <p id="ct-name-error" className="field-error">{errors.name}</p>
          )}
        </div>
        <div>
          <label htmlFor="ct-phone" className="field-label">
            Phone Number <span className="text-gold-text" aria-hidden="true">*</span>
          </label>
          <input
            id="ct-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            value={data.phone}
            onChange={onChange}
            className="field-input"
            placeholder="+91 99911 17748"
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? "ct-phone-error" : undefined}
          />
          {errors.phone && (
            <p id="ct-phone-error" className="field-error">{errors.phone}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="ct-email" className="field-label">
            Email Address <span className="text-muted normal-case tracking-normal">(optional)</span>
          </label>
          <input
            id="ct-email"
            name="email"
            type="email"
            autoComplete="email"
            value={data.email}
            onChange={onChange}
            className="field-input"
            placeholder="you@example.com"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "ct-email-error" : undefined}
          />
          {errors.email && (
            <p id="ct-email-error" className="field-error">{errors.email}</p>
          )}
        </div>
        <div>
          <label htmlFor="ct-subject" className="field-label">
            Subject <span className="text-muted normal-case tracking-normal">(optional)</span>
          </label>
          <input
            id="ct-subject"
            name="subject"
            type="text"
            maxLength={200}
            value={data.subject}
            onChange={onChange}
            className="field-input"
            placeholder="Buying, selling, documents..."
            aria-invalid={!!errors.subject}
            aria-describedby={errors.subject ? "ct-subject-error" : undefined}
          />
          {errors.subject && (
            <p id="ct-subject-error" className="field-error">{errors.subject}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="ct-message" className="field-label">
          Message <span className="text-gold-text" aria-hidden="true">*</span>
        </label>
        <textarea
          id="ct-message"
          name="message"
          rows={4}
          required
          maxLength={4000}
          value={data.message}
          onChange={onChange}
          className="field-input resize-none min-h-[120px]"
          placeholder="Tell us how we can help you"
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "ct-message-error" : undefined}
        />
        {errors.message && (
          <p id="ct-message-error" className="field-error">{errors.message}</p>
        )}
      </div>

      {status !== "idle" && (
        <div
          className={`flex items-start gap-2.5 p-4 text-[0.85rem] leading-[1.7] border ${
            status === "saved"
              ? "text-navy bg-gold-soft/60 border-gold/50"
              : status === "error"
                ? "text-error bg-white border-error/30"
                : "text-navy bg-white border-line"
          }`}
          role={status === "error" ? "alert" : "status"}
          aria-live="polite"
        >
          {status === "saved" ? (
            <CheckCircle2 className="w-4 h-4 mt-1 shrink-0 text-gold-text" aria-hidden="true" />
          ) : (
            <AlertCircle className="w-4 h-4 mt-1 shrink-0" aria-hidden="true" />
          )}
          <div className="space-y-3">
            <p>{statusMessage}</p>
            {status !== "error" && waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-navy underline decoration-gold underline-offset-4 hover:text-gold-text"
              >
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                Open WhatsApp again
              </a>
            )}
          </div>
        </div>
      )}

      <div className="pt-1 flex flex-col sm:flex-row sm:items-center gap-5">
        <button type="submit" disabled={submitting} className="btn-primary disabled:opacity-60 disabled:cursor-not-allowed">
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              Sending...
            </>
          ) : (
            <>
              Send Message
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </>
          )}
        </button>
        <p className="text-[0.75rem] leading-[1.7] text-muted max-w-xs">
          Saves your message for our team and opens WhatsApp with your details.
        </p>
      </div>
    </form>
  );
}
