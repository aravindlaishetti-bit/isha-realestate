"use client";

import { useState } from "react";
import { ArrowUpRight, CheckCircle2, AlertCircle } from "lucide-react";
import { buildWhatsAppLink, buildSiteVisitMessage } from "@/lib/whatsapp";

interface FormData {
  name: string;
  phone: string;
  interestedProperty: string;
  preferredDate: string;
  message: string;
}

interface FormErrors {
  name?: string;
  phone?: string;
}

const initial: FormData = {
  name: "",
  phone: "",
  interestedProperty: "",
  preferredDate: "",
  message: "",
};

function validate(data: FormData): FormErrors {
  const errors: FormErrors = {};
  if (!data.name.trim()) errors.name = "Please enter your name.";
  const phone = data.phone.trim();
  if (!phone) errors.phone = "Please enter your phone number.";
  else if (!/^[0-9+\-\s()]{8,20}$/.test(phone))
    errors.phone = "Please enter a valid phone number.";
  return errors;
}

export function SiteVisitForm({ dark = false }: { dark?: boolean }) {
  const [data, setData] = useState<FormData>(initial);
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");

  const onChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setData((d) => ({ ...d, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    if (status !== "idle") setStatus("idle");
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors = validate(data);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setStatus("error");
      return;
    }

    const message = buildSiteVisitMessage({
      name: data.name.trim(),
      phone: data.phone.trim(),
      interestedProperty: data.interestedProperty.trim(),
      preferredDate: data.preferredDate,
      message: data.message.trim(),
    });
    const url = buildWhatsAppLink(message);
    window.open(url, "_blank", "noopener,noreferrer");
    setStatus("success");
  };

  const labelClass = dark
    ? "field-label text-white/60"
    : "field-label";
  const inputClass = dark
    ? "field-input field-input-light"
    : "field-input";

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-7">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-7">
        <div>
          <label htmlFor="sv-name" className={labelClass}>
            Name <span className="text-purple">*</span>
          </label>
          <input
            id="sv-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            value={data.name}
            onChange={onChange}
            className={inputClass}
            placeholder="Your full name"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "sv-name-error" : undefined}
          />
          {errors.name && (
            <p id="sv-name-error" className="mt-2 text-[0.75rem] text-purple">
              {errors.name}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="sv-phone" className={labelClass}>
            Phone Number <span className="text-purple">*</span>
          </label>
          <input
            id="sv-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            value={data.phone}
            onChange={onChange}
            className={inputClass}
            placeholder="+91"
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? "sv-phone-error" : undefined}
          />
          {errors.phone && (
            <p id="sv-phone-error" className="mt-2 text-[0.75rem] text-purple">
              {errors.phone}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-7">
        <div>
          <label htmlFor="sv-property" className={labelClass}>
            Interested Property
          </label>
          <input
            id="sv-property"
            name="interestedProperty"
            type="text"
            value={data.interestedProperty}
            onChange={onChange}
            className={inputClass}
            placeholder="Property name or location (optional)"
          />
        </div>
        <div>
          <label htmlFor="sv-date" className={labelClass}>
            Preferred Visit Date
          </label>
          <input
            id="sv-date"
            name="preferredDate"
            type="date"
            value={data.preferredDate}
            onChange={onChange}
            className={inputClass}
            min={new Date().toISOString().split("T")[0]}
          />
        </div>
      </div>

      <div>
        <label htmlFor="sv-message" className={labelClass}>
          Message
        </label>
        <textarea
          id="sv-message"
          name="message"
          rows={3}
          value={data.message}
          onChange={onChange}
          className={`${inputClass} resize-none min-h-[96px]`}
          placeholder="Any specific questions or preferences (optional)"
        />
      </div>

      {status === "error" && Object.keys(errors).length > 0 && (
        <div className={dark ? "flex items-start gap-3 text-white/85 text-[0.85rem]" : "flex items-start gap-3 text-purple text-[0.85rem]"} role="alert">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <p>Please check the highlighted fields and try again.</p>
        </div>
      )}

      {status === "success" && (
        <div
          className={dark ? "flex items-start gap-3 text-white/85 text-[0.85rem]" : "flex items-start gap-3 text-purple text-[0.85rem]"}
          role="status"
          aria-live="polite"
        >
          <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <p>
            WhatsApp opened with your site visit details. If it didn&apos;t open,
            please allow pop-ups or use the WhatsApp button on this page.
          </p>
        </div>
      )}

      <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-5">
        <button type="submit" className={dark ? "btn-purple" : "btn-primary"}>
          Book a Site Visit
          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
        </button>
        <p className={dark ? "text-[0.72rem] leading-[1.7] text-white/45 max-w-xs" : "text-[0.72rem] leading-[1.7] text-charcoal/65 max-w-xs"}>
          This will open WhatsApp with your details. No information is stored on
          this website.
        </p>
      </div>
    </form>
  );
}

