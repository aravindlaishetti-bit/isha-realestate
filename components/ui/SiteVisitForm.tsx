"use client";

import { useState } from "react";
import { AlertCircle, ArrowUpRight, CheckCircle2, Loader2, MessageCircle } from "lucide-react";
import { buildWhatsAppLink, buildSiteVisitMessage } from "@/lib/whatsapp";

interface FormData {
  name: string;
  phone: string;
  email: string;
  interestedProperty: string;
  preferredDate: string;
  preferredTime: string;
  message: string;
  website: string;
}

interface FormErrors {
  name?: string;
  phone?: string;
  email?: string;
  preferredDate?: string;
}

interface SiteVisitFormProps {
  idPrefix?: string;
  defaultProperty?: string;
}

const TIME_SLOTS = [
  "Morning (9 AM â€“ 12 PM)",
  "Afternoon (12 PM â€“ 4 PM)",
  "Evening (4 PM â€“ 7 PM)",
  "Flexible â€” please call to coordinate",
];

export function SiteVisitForm({ idPrefix = "sv", defaultProperty = "" }: SiteVisitFormProps) {
  const [data, setData] = useState<FormData>({
    name: "",
    phone: "",
    email: "",
    interestedProperty: defaultProperty,
    preferredDate: "",
    preferredTime: "",
    message: "",
    website: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<"idle" | "saved" | "wa-only" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const [waHref, setWaHref] = useState("");

  const onChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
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

    const nextErrors: FormErrors = {};
    if (data.name.trim().length < 2) nextErrors.name = "Please enter your name.";
    const phone = data.phone.trim();
    if (!phone) nextErrors.phone = "Please enter your phone number.";
    else if (!/^[0-9+\-\s()]{8,20}$/.test(phone) || phone.replace(/\D/g, "").length < 8)
      nextErrors.phone = "Please enter a valid phone number.";
    if (data.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim()))
      nextErrors.email = "Please enter a valid email address.";
    if (data.preferredDate && data.preferredDate < new Date().toISOString().split("T")[0])
      nextErrors.preferredDate = "Please choose today or a future date.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setStatus("error");
      setStatusMessage("Please check the highlighted fields and try again.");
      return;
    }

    const url = buildWhatsAppLink(
      buildSiteVisitMessage({
        name: data.name.trim(),
        phone: data.phone.trim(),
        email: data.email.trim(),
        interestedProperty: data.interestedProperty.trim(),
        preferredDate: data.preferredDate,
        preferredTime: data.preferredTime,
        message: data.message.trim(),
      })
    );
    setWaHref(url);
    window.open(url, "_blank", "noopener,noreferrer");

    setSubmitting(true);
    setStatus("idle");

    try {
      const res = await fetch("/api/site-visits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name.trim(),
          phone: data.phone.trim(),
          email: data.email.trim(),
          property: data.interestedProperty.trim(),
          preferredDate: data.preferredDate,
          preferredTime: data.preferredTime,
          message: data.message.trim(),
          website: data.website,
        }),
      });
      const json = await res.json();

      if (res.ok && json.ok) {
        setStatus("saved");
        setStatusMessage(
          "Your site visit request has been recorded and opened in WhatsApp. Press Send in WhatsApp so our team can confirm your slot quickly."
        );
      } else {
        setStatus("wa-only");
        setStatusMessage(
          `${json.error || "We couldn't save your request online right now."} Please send it in the WhatsApp window that opened to confirm your visit.`
        );
      }
    } catch {
      setStatus("wa-only");
      setStatusMessage(
        "Network issue while saving â€” your site visit request is ready in WhatsApp. Please press Send there."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const today = new Date().toISOString().split("T")[0];

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div className="hidden" aria-hidden="true">
        <label htmlFor={`${idPrefix}-website`}>Website</label>
        <input
          id={`${idPrefix}-website`}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={data.website}
          onChange={onChange}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor={`${idPrefix}-name`} className="field-label">
            Name <span className="text-gold-text" aria-hidden="true">*</span>
          </label>
          <input
            id={`${idPrefix}-name`}
            name="name"
            type="text"
            autoComplete="name"
            required
            value={data.name}
            onChange={onChange}
            className="field-input"
            placeholder="Your full name"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? `${idPrefix}-name-error` : undefined}
          />
          {errors.name && (
            <p id={`${idPrefix}-name-error`} className="field-error">{errors.name}</p>
          )}
        </div>
        <div>
          <label htmlFor={`${idPrefix}-phone`} className="field-label">
            Phone Number <span className="text-gold-text" aria-hidden="true">*</span>
          </label>
          <input
            id={`${idPrefix}-phone`}
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            value={data.phone}
            onChange={onChange}
            className="field-input"
            placeholder="+91 99911 17748"
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? `${idPrefix}-phone-error` : undefined}
          />
          {errors.phone && (
            <p id={`${idPrefix}-phone-error`} className="field-error">{errors.phone}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor={`${idPrefix}-email`} className="field-label">
            Email <span className="text-muted normal-case tracking-normal">(optional)</span>
          </label>
          <input
            id={`${idPrefix}-email`}
            name="email"
            type="email"
            autoComplete="email"
            value={data.email}
            onChange={onChange}
            className="field-input"
            placeholder="you@example.com"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? `${idPrefix}-email-error` : undefined}
          />
          {errors.email && (
            <p id={`${idPrefix}-email-error`} className="field-error">{errors.email}</p>
          )}
        </div>
        <div>
          <label htmlFor={`${idPrefix}-property`} className="field-label">
            Property / Location of Interest
          </label>
          <input
            id={`${idPrefix}-property`}
            name="interestedProperty"
            type="text"
            value={data.interestedProperty}
            onChange={onChange}
            className="field-input"
            placeholder="Area, mandal or property (optional)"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor={`${idPrefix}-date`} className="field-label">
            Preferred Visit Date
          </label>
          <input
            id={`${idPrefix}-date`}
            name="preferredDate"
            type="date"
            value={data.preferredDate}
            onChange={onChange}
            className="field-input"
            min={today}
            aria-invalid={!!errors.preferredDate}
            aria-describedby={errors.preferredDate ? `${idPrefix}-date-error` : undefined}
          />
          {errors.preferredDate && (
            <p id={`${idPrefix}-date-error`} className="field-error">{errors.preferredDate}</p>
          )}
        </div>
        <div>
          <label htmlFor={`${idPrefix}-time`} className="field-label">
            Preferred Time
          </label>
          <select
            id={`${idPrefix}-time`}
            name="preferredTime"
            value={data.preferredTime}
            onChange={onChange}
            className="field-input field-select"
          >
            <option value="">Any time (flexible)</option>
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>{slot}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor={`${idPrefix}-message`} className="field-label">
          Message <span className="text-muted normal-case tracking-normal">(optional)</span>
        </label>
        <textarea
          id={`${idPrefix}-message`}
          name="message"
          rows={2}
          maxLength={4000}
          value={data.message}
          onChange={onChange}
          className="field-input resize-none min-h-[72px]"
          placeholder="Any specific questions or preferences"
        />
      </div>

      {status !== "idle" && (
        <div
          className={`flex items-start gap-2.5 p-3 text-[0.8rem] leading-[1.7] border ${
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

      <div className="pt-1 flex flex-col sm:flex-row sm:items-center gap-4">
        <button type="submit" disabled={submitting} className="btn-primary px-6 py-3 text-sm disabled:opacity-60 disabled:cursor-not-allowed">
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              Booking...
            </>
          ) : (
            <>
              Book a Site Visit
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </>
          )}
        </button>
        <p className="text-[0.75rem] leading-[1.7] text-muted max-w-sm">
          Saves your visit request for our team and opens WhatsApp with your details.
        </p>
      </div>
    </form>
  );
}

