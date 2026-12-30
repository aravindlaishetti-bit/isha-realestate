export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function formatPhoneForDisplay(phone: string): string {
  return phone;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length <= 100;
}

/** Format a numeric INR amount in Indian numbering (e.g. ₹35,00,000). */
export function formatINR(amount: number | null | undefined): string | undefined {
  if (amount === null || amount === undefined || !Number.isFinite(amount)) return undefined;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(value?: string | null): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function formatDateTime(value?: string | null): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function statusLabel(status?: string | null): string {
  if (!status) return "Unknown";
  const s = status.toLowerCase();
  if (s === "coming-soon") return "Coming Soon";
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Only allow safe same-origin relative paths for post-auth redirects. */
export function getSafeRedirectPath(candidate: string | null | undefined, fallback = "/"): string {
  if (!candidate) return fallback;
  if (!candidate.startsWith("/") || candidate.startsWith("//")) return fallback;
  if (candidate.includes("\\") || /[\r\n]/.test(candidate)) return fallback;
  return candidate;
}

/** Returns a path that non-admin customers may be redirected to after login. */
export function getSafeCustomerRedirectPath(
  candidate: string | null | undefined,
  fallback = "/"
): string {
  const safe = getSafeRedirectPath(candidate, fallback);
  if (safe === "/admin" || safe.startsWith("/admin/")) return fallback;
  return safe;
}

export function cleanText(value: unknown, maxLength = 2000): string {
  if (typeof value !== "string") return "";
  // Strip control characters except newline, carriage return and tab.
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLength);
}

export function normalizeEmail(value: unknown): string {
  return cleanText(value, 200).toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 200;
}

export function isValidPhone(phone: string): boolean {
  const p = phone.trim();
  return /^[0-9+\-\s()]{8,20}$/.test(p) && p.replace(/\D/g, "").length >= 8;
}

/** Normalize an Indian phone number to international wa.me digits (without '+'). */
export function toWhatsAppDigits(phone: string): string | null {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return digits;
  if (digits.length >= 10 && digits.length <= 15) return digits;
  return null;
}
