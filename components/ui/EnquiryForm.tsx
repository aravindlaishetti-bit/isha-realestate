"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  ImagePlus,
  Loader2,
  MessageCircle,
  X,
} from "lucide-react";
import { buildLandEnquiryMessage, buildWhatsAppLink } from "@/lib/whatsapp";
import { LAND_TYPES } from "@/lib/constants";
import { MAX_IMAGE_BYTES, MAX_SELLER_IMAGES, ALLOWED_IMAGE_TYPES } from "@/lib/security/file-validation";

type Intent = "buy" | "sell";

interface FormData {
  name: string;
  phone: string;
  email: string;
  location: string;
  landType: string;
  size: string;
  budget: string;
  expectedPrice: string;
  message: string;
  website: string; // honeypot — must remain empty
}

interface FormErrors {
  name?: string;
  phone?: string;
  email?: string;
  location?: string;
  message?: string;
  images?: string;
}

interface EnquiryFormProps {
  intent: Intent;
  idPrefix?: string;
  defaultLocation?: string;
  propertyTitle?: string;
}

function validate(data: FormData, emailRequired = false): FormErrors {
  const errors: FormErrors = {};
  if (data.name.trim().length < 2) errors.name = "Please enter your full name.";
  const phone = data.phone.trim();
  if (!phone) errors.phone = "Please enter your phone number.";
  else if (!/^[0-9+\-\s()]{8,20}$/.test(phone) || phone.replace(/\D/g, "").length < 8)
    errors.phone = "Please enter a valid phone number.";
  const email = data.email.trim();
  if (emailRequired && !email) errors.email = "Please enter your email address.";
  else if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = "Please enter a valid email address.";
  if (data.location.trim().length < 2)
    errors.location = "Please enter your preferred area or mandal.";
  if (data.message.length > 4000) errors.message = "Description is too long (max 4,000 characters).";
  return errors;
}

export function EnquiryForm({
  intent,
  idPrefix,
  defaultLocation = "",
  propertyTitle,
}: EnquiryFormProps) {
  const prefix = idPrefix ?? `land-${intent}`;
  const [data, setData] = useState<FormData>({
    name: "",
    phone: "",
    email: "",
    location: defaultLocation,
    landType: "",
    size: "",
    budget: "",
    expectedPrice: "",
    message: propertyTitle ? `Interested in: ${propertyTitle}` : "",
    website: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<"idle" | "saved" | "wa-only" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const [waHref, setWaHref] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    const urlsRef = previewUrlsRef;
    return () => {
      urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
      urlsRef.current = [];
    };
  }, []);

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

  const onFilesSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (selected.length === 0) return;

    const combined = [...files, ...selected];
    if (combined.length > MAX_SELLER_IMAGES) {
      setErrors((prev) => ({
        ...prev,
        images: `You can attach up to ${MAX_SELLER_IMAGES} images.`,
      }));
      return;
    }

    for (const file of selected) {
      if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
        setErrors((prev) => ({
          ...prev,
          images: "Only JPG, PNG, WEBP, or AVIF images are allowed.",
        }));
        return;
      }
      if (file.size > MAX_IMAGE_BYTES || file.size <= 0) {
        setErrors((prev) => ({
          ...prev,
          images: `"${file.name}" must be smaller than 5 MB.`,
        }));
        return;
      }
    }

    setErrors((prev) => ({ ...prev, images: undefined }));
    const newUrls = selected.map((f) => URL.createObjectURL(f));
    previewUrlsRef.current.push(...newUrls);
    setFiles(combined);
    setPreviews((prev) => [...prev, ...newUrls]);
  };

  const removeFile = (index: number) => {
    const target = previews[index];
    if (target) {
      URL.revokeObjectURL(target);
      previewUrlsRef.current = previewUrlsRef.current.filter((u) => u !== target);
    }
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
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

    const effectiveBudget =
      intent === "sell" ? data.expectedPrice.trim() : data.budget.trim();

    const messageBody = propertyTitle
      ? `Property: ${propertyTitle}\n${data.message.trim()}`.trim()
      : data.message.trim();

    const waUrl = buildWhatsAppLink(
      buildLandEnquiryMessage({
        intent,
        name: data.name.trim(),
        phone: data.phone.trim(),
        email: data.email.trim(),
        location: data.location.trim(),
        landType: data.landType,
        size: data.size.trim(),
        budget: effectiveBudget,
        expectedPrice: data.expectedPrice.trim(),
        message: messageBody,
        imagesCount: files.length,
      }),
      "919991117748"
    );

    setWaHref(waUrl);
    // Reserve a tab now; navigate to WhatsApp only after the database save succeeds.
    const waWindow = window.open("about:blank", "_blank");

    setSubmitting(true);
    setStatus("idle");
    setStatusMessage("");

    let attachments: string[] = [];
    let imageWarning = "";

    try {
      if (intent === "sell" && files.length > 0) {
        const formData = new FormData();
        files.forEach((f) => formData.append("files", f));
        try {
          const uploadRes = await fetch("/api/enquiries/seller-images", {
            method: "POST",
            body: formData,
          });
          const uploadJson = await uploadRes.json();
          if (uploadRes.ok && uploadJson.ok && Array.isArray(uploadJson.paths)) {
            attachments = uploadJson.paths;
          } else {
            imageWarning =
              " Your photos could not be uploaded online yet — please attach them directly in the WhatsApp chat.";
          }
        } catch {
          imageWarning =
            " Photo upload is unavailable right now — please attach your photos directly in WhatsApp.";
        }
      }

      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          intent,
          name: data.name.trim(),
          phone: data.phone.trim(),
          email: data.email.trim(),
          location: data.location.trim(),
          landType: data.landType,
          size: data.size.trim(),
          budget: effectiveBudget,
          message: messageBody,
          attachments,
          website: data.website,
        }),
      });

      const json = await res.json();
      if (res.ok && json.ok) {
        if (waWindow) {
          waWindow.location.href = waUrl;
        }
        setStatus("saved");
        setStatusMessage(
          `Your enquiry has been saved for our team and opened in WhatsApp.${imageWarning} Please press Send in WhatsApp to deliver your message immediately.`
        );
      } else {
        waWindow?.close();
        setStatus("wa-only");
        setStatusMessage(
          `${json.error || "We couldn't save an online copy right now."} Your details are ready in the WhatsApp window that opened — please send them there.${imageWarning}`
        );
      }
    } catch {
      waWindow?.close();
      setStatus("wa-only");
      setStatusMessage(
        `Network issue while saving online — your enquiry is ready in WhatsApp. Please press Send in the WhatsApp window that opened.${imageWarning}`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      {/* Honeypot spam trap — visually hidden from real users */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor={`${prefix}-website`}>Website</label>
        <input
          id={`${prefix}-website`}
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
          <label htmlFor={`${prefix}-name`} className="field-label">
            Name <span className="text-gold-text" aria-hidden="true">*</span>
          </label>
          <input
            id={`${prefix}-name`}
            name="name"
            type="text"
            autoComplete="name"
            required
            value={data.name}
            onChange={onChange}
            className="field-input"
            placeholder="Your full name"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? `${prefix}-name-error` : undefined}
          />
          {errors.name && (
            <p id={`${prefix}-name-error`} className="field-error">{errors.name}</p>
          )}
        </div>
        <div>
          <label htmlFor={`${prefix}-phone`} className="field-label">
            Phone Number <span className="text-gold-text" aria-hidden="true">*</span>
          </label>
          <input
            id={`${prefix}-phone`}
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            value={data.phone}
            onChange={onChange}
            className="field-input"
            placeholder="+91 99911 17748"
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? `${prefix}-phone-error` : undefined}
          />
          {errors.phone && (
            <p id={`${prefix}-phone-error`} className="field-error">{errors.phone}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor={`${prefix}-email`} className="field-label">
            Email <span className="text-muted normal-case tracking-normal">(optional)</span>
          </label>
          <input
            id={`${prefix}-email`}
            name="email"
            type="email"
            autoComplete="email"
            value={data.email}
            onChange={onChange}
            className="field-input"
            placeholder="you@example.com"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? `${prefix}-email-error` : undefined}
          />
          {errors.email && (
            <p id={`${prefix}-email-error`} className="field-error">{errors.email}</p>
          )}
        </div>
        <div>
          <label htmlFor={`${prefix}-location`} className="field-label">
            {intent === "buy" ? "Preferred Area / Mandal" : "Land Location / Mandal"}{" "}
            <span className="text-gold-text" aria-hidden="true">*</span>
          </label>
          <input
            id={`${prefix}-location`}
            name="location"
            type="text"
            required
            value={data.location}
            onChange={onChange}
            className="field-input"
            placeholder="Area, district or mandal"
            aria-invalid={!!errors.location}
            aria-describedby={errors.location ? `${prefix}-location-error` : undefined}
          />
          {errors.location && (
            <p id={`${prefix}-location-error`} className="field-error">{errors.location}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor={`${prefix}-type`} className="field-label">
            Land Type <span className="text-muted normal-case tracking-normal">(optional)</span>
          </label>
          <select
            id={`${prefix}-type`}
            name="landType"
            value={data.landType}
            onChange={onChange}
            className="field-input field-select"
          >
            <option value="">Select land type</option>
            {LAND_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
            <option value="Not sure yet">Not sure yet</option>
          </select>
        </div>
        <div>
          <label htmlFor={`${prefix}-size`} className="field-label">
            Approximate Size <span className="text-muted normal-case tracking-normal">(optional)</span>
          </label>
          <input
            id={`${prefix}-size`}
            name="size"
            type="text"
            value={data.size}
            onChange={onChange}
            className="field-input"
            placeholder="e.g. 200 sq yards, 1 acre"
          />
        </div>
      </div>

      {intent === "buy" ? (
        <div>
          <label htmlFor={`${prefix}-budget`} className="field-label">
            Approximate Budget <span className="text-muted normal-case tracking-normal">(optional)</span>
          </label>
          <input
            id={`${prefix}-budget`}
            name="budget"
            type="text"
            value={data.budget}
            onChange={onChange}
            className="field-input"
            placeholder="Share your budget range (e.g. ₹30 Lakhs)"
          />
        </div>
      ) : (
        <>
          <div>
            <label htmlFor={`${prefix}-expectedPrice`} className="field-label">
              Expected Price <span className="text-muted normal-case tracking-normal">(optional)</span>
            </label>
            <input
              id={`${prefix}-expectedPrice`}
              name="expectedPrice"
              type="text"
              value={data.expectedPrice}
              onChange={onChange}
              className="field-input"
              placeholder="Your expected price (e.g. ₹45 Lakhs or negotiable)"
            />
          </div>

          <div>
            <label className="field-label" htmlFor={`${prefix}-images`}>
              Land / Property Images{" "}
              <span className="text-muted normal-case tracking-normal">
                (optional, up to {MAX_SELLER_IMAGES}, max 5 MB each)
              </span>
            </label>
            <input
              ref={fileInputRef}
              id={`${prefix}-images`}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              multiple
              onChange={onFilesSelected}
              className="sr-only"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center justify-center gap-2.5 border border-dashed border-line-dark bg-surface px-4 py-5 text-[0.85rem] text-navy font-medium hover:border-gold hover:bg-gold-soft/40 transition-colors"
            >
              <ImagePlus className="w-4 h-4 text-gold-text" aria-hidden="true" />
              Choose photos ({files.length}/{MAX_SELLER_IMAGES} selected)
            </button>
            {previews.length > 0 && (
              <ul className="mt-3 grid grid-cols-3 sm:grid-cols-5 gap-3" aria-label="Selected images">
                {previews.map((src, i) => (
                  <li key={src} className="relative aspect-square border border-line bg-surface overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt={`Preview ${i + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeFile(i)}
                      aria-label={`Remove image ${i + 1}`}
                      className="absolute top-1 right-1 w-6 h-6 flex items-center justify-center bg-navy text-white rounded-full hover:bg-error transition-colors"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {errors.images && <p className="field-error">{errors.images}</p>}
          </div>
        </>
      )}

      <div>
        <label htmlFor={`${prefix}-message`} className="field-label">
          {intent === "sell" ? "Property Description" : "Additional Details"}{" "}
          <span className="text-muted normal-case tracking-normal">(optional)</span>
        </label>
        <textarea
          id={`${prefix}-message`}
          name="message"
          rows={intent === "sell" ? 4 : 3}
          maxLength={4000}
          value={data.message}
          onChange={onChange}
          className="field-input resize-none min-h-[96px]"
          placeholder={
            intent === "sell"
              ? "Describe your land — boundaries, road access, surroundings, documents available..."
              : "Anything else we should know?"
          }
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? `${prefix}-message-error` : undefined}
        />
        {errors.message && (
          <p id={`${prefix}-message-error`} className="field-error">{errors.message}</p>
        )}
      </div>

      {status !== "idle" && (
        <div
          className={`flex items-start gap-2.5 p-4 text-[0.85rem] leading-[1.7] border ${
            status === "saved"
              ? "text-navy bg-gold-soft/60 border-gold/50"
              : status === "error"
                ? "text-error bg-white border-error/30"
                : "text-navy bg-surface border-line"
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
              Submitting...
            </>
          ) : (
            <>
              {intent === "buy" ? "Send Buying Enquiry" : "Send Selling Enquiry"}
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </>
          )}
        </button>
        <p className="text-[0.75rem] leading-[1.7] text-muted max-w-sm">
          Saves your enquiry securely for our team and opens WhatsApp with your details.
        </p>
      </div>
    </form>
  );
}
