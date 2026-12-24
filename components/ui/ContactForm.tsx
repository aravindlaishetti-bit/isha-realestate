"use client";

import { useState } from "react";
import { ArrowUpRight, CheckCircle2, AlertCircle } from "lucide-react";
import { buildWhatsAppLink, buildContactMessage } from "@/lib/whatsapp";

interface FormData {
  name: string;
  phone: string;
  email: string;
  message: string;
}

interface FormErrors {
  name?: string;
  phone?: string;
  email?: string;
  message?: string;
}

const initial: FormData = { name: "", phone: "", email: "", message: "" };

function validate(data: FormData): FormErrors {
  const errors: FormErrors = {};
  if (!data.name.trim()) errors.name = "Please enter your name.";
  const phone = data.phone.trim();
  if (!phone) errors.phone = "Please enter your phone number.";
  else if (!/^[0-9+\-\s()]{8,20}$/.test(phone))
    errors.phone = "Please enter a valid phone number.";
  const email = data.email.trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = "Please enter a valid email address.";
  if (!data.message.trim()) errors.message = "Please enter a message.";
  return errors;
}

export function ContactForm() {
  const [data, setData] = useState<FormData>(initial);
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");

  const onChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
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
    const url = buildWhatsAppLink(
      buildContactMessage({
        name: data.name.trim(),
        phone: data.phone.trim(),
        email: data.email.trim(),
        message: data.message.trim(),
      })
    );
    window.open(url, "_blank", "noopener,noreferrer");
    setStatus("success");
  };

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-7">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-7">
        <div>
          <label htmlFor="ct-name" className="field-label">
            Name <span className="text-purple">*</span>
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
            <p id="ct-name-error" className="mt-2 text-[0.75rem] text-[#6B587C]">
              {errors.name}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="ct-phone" className="field-label">
            Phone Number <span className="text-purple">*</span>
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
            placeholder="+91"
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? "ct-phone-error" : undefined}
          />
          {errors.phone && (
            <p id="ct-phone-error" className="mt-2 text-[0.75rem] text-[#6B587C]">
              {errors.phone}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="ct-email" className="field-label">
          Email Address <span className="text-charcoal/65/60">(optional)</span>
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
          <p id="ct-email-error" className="mt-2 text-[0.75rem] text-[#6B587C]">
            {errors.email}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="ct-message" className="field-label">
          Message <span className="text-purple">*</span>
        </label>
        <textarea
          id="ct-message"
          name="message"
          rows={4}
          required
          value={data.message}
          onChange={onChange}
          className="field-input resize-none min-h-[120px]"
          placeholder="Tell us how we can help you"
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "ct-message-error" : undefined}
        />
        {errors.message && (
          <p id="ct-message-error" className="mt-2 text-[0.75rem] text-[#6B587C]">
            {errors.message}
          </p>
        )}
      </div>

      {status === "error" && Object.keys(errors).length > 0 && (
        <div className="flex items-start gap-3 text-[#6B587C] text-[0.85rem]" role="alert">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <p>Please check the highlighted fields and try again.</p>
        </div>
      )}

      {status === "success" && (
        <div
          className="flex items-start gap-3 text-[#6B587C] text-[0.85rem]"
          role="status"
          aria-live="polite"
        >
          <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <p>
            WhatsApp opened with your message details. If it didn&apos;t open,
            please allow pop-ups or use the WhatsApp button on this page.
          </p>
        </div>
      )}

      <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-5">
        <button type="submit" className="btn-primary">
          Send via WhatsApp
          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
        </button>
        <p className="text-[0.72rem] leading-[1.7] text-charcoal/65 max-w-xs">
          This will open WhatsApp with your details. No information is stored on
          this website.
        </p>
      </div>
    </form>
  );
}

