"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2, Save } from "lucide-react";
import type { SiteSettingsRow } from "@/lib/types/admin";
import { BRAND } from "@/lib/constants";

export function AdminSettingsForm({ initial }: { initial: SiteSettingsRow | null }) {
  const router = useRouter();
  const [form, setForm] = useState({
    business_phone: initial?.business_phone ?? BRAND.phoneDisplay,
    whatsapp_number: initial?.whatsapp_number ?? BRAND.whatsappNumber,
    business_email: initial?.business_email ?? BRAND.email,
    instagram_url: initial?.instagram_url ?? BRAND.instagramUrl,
    tagline: initial?.tagline ?? BRAND.tagline,
    location_text: initial?.location_text ?? BRAND.location,
    notification_email: initial?.notification_email ?? "",
    private_notes: initial?.private_notes ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const set = (key: keyof typeof form, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setFeedback({ ok: false, text: json.error || "Could not save settings." });
        return;
      }
      setFeedback({ ok: true, text: "Settings saved. Public pages will reflect changes shortly." });
      router.refresh();
    } catch {
      setFeedback({ ok: false, text: "Network error. Please try again." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="max-w-3xl space-y-6">
      {feedback && (
        <div
          className={`flex items-start gap-2.5 p-4 border text-[0.88rem] ${
            feedback.ok
              ? "bg-gold-soft/50 border-gold/30 text-navy"
              : "bg-white border-error/30 text-error"
          }`}
          role="status"
        >
          {feedback.ok ? (
            <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-gold-text" />
          ) : (
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          )}
          <p>{feedback.text}</p>
        </div>
      )}

      <section className="bg-white border border-line p-6 sm:p-8 space-y-5">
        <h2 className="text-[0.74rem] font-semibold tracking-[0.18em] uppercase text-navy">
          Public Business Contact Details
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="s-phone" className="field-label">Business Phone</label>
            <input
              id="s-phone"
              className="field-input"
              value={form.business_phone}
              onChange={(e) => set("business_phone", e.target.value)}
              placeholder="+91 99911 17748"
            />
          </div>
          <div>
            <label htmlFor="s-wa" className="field-label">WhatsApp Number</label>
            <input
              id="s-wa"
              className="field-input"
              value={form.whatsapp_number}
              onChange={(e) => set("whatsapp_number", e.target.value)}
              placeholder="919991117748 (with country code, digits only)"
            />
            <p className="mt-1.5 text-[0.72rem] text-muted">Include country code 91 for Indian numbers.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="s-email" className="field-label">Business Email</label>
            <input
              id="s-email"
              type="email"
              className="field-input"
              value={form.business_email}
              onChange={(e) => set("business_email", e.target.value)}
              placeholder="isharealestateofficial@gmail.com"
            />
          </div>
          <div>
            <label htmlFor="s-ig" className="field-label">Instagram URL</label>
            <input
              id="s-ig"
              type="url"
              className="field-input"
              value={form.instagram_url}
              onChange={(e) => set("instagram_url", e.target.value)}
              placeholder="https://www.instagram.com/..."
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="s-tagline" className="field-label">Tagline</label>
            <input
              id="s-tagline"
              className="field-input"
              value={form.tagline}
              onChange={(e) => set("tagline", e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="s-loc" className="field-label">Location Text</label>
            <input
              id="s-loc"
              className="field-input"
              value={form.location_text}
              onChange={(e) => set("location_text", e.target.value)}
            />
          </div>
        </div>
      </section>

      <section className="bg-white border border-line p-6 sm:p-8 space-y-5">
        <h2 className="text-[0.74rem] font-semibold tracking-[0.18em] uppercase text-navy">
          Private Admin Notes
        </h2>
        <div>
          <label htmlFor="s-notif" className="field-label">Internal Notification Email (admin-only record)</label>
          <input
            id="s-notif"
            type="email"
            className="field-input"
            value={form.notification_email}
            onChange={(e) => set("notification_email", e.target.value)}
            placeholder="owner@example.com"
          />
        </div>
        <div>
          <label htmlFor="s-notes" className="field-label">Private Notes (never public)</label>
          <textarea
            id="s-notes"
            className="field-input min-h-[110px] resize-y"
            value={form.private_notes}
            onChange={(e) => set("private_notes", e.target.value)}
            placeholder="Internal reminders or operating notes..."
          />
        </div>
      </section>

      <div>
        <button type="submit" disabled={saving} className="btn-primary disabled:opacity-60">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>
    </form>
  );
}
