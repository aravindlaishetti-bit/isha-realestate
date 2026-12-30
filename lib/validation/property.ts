import { cleanText, isValidSlug, slugify } from "@/lib/utils";

const AVAILABILITY = new Set(["available", "coming-soon", "sold"]);
const PUBLICATION = new Set(["draft", "published"]);

export type PropertyValidationResult =
  | { valid: true; data: Record<string, unknown> }
  | { valid: false; errors: Record<string, string> };

export function validatePropertyInput(
  body: Record<string, unknown>,
  partial = false
): PropertyValidationResult {
  const errors: Record<string, string> = {};
  const data: Record<string, unknown> = {};

  if (!partial || body.title !== undefined) {
    const title = cleanText(body.title, 200);
    if (title.length < 2) errors.title = "Property title must be at least 2 characters.";
    else data.title = title;
  }

  if (!partial || body.slug !== undefined) {
    const slug = slugify(String(body.slug ?? data.title ?? body.title ?? ""));
    if (!isValidSlug(slug)) errors.slug = "Slug may only contain lowercase letters, numbers and hyphens.";
    else data.slug = slug;
  }

  if (!partial || body.location !== undefined) {
    const location = cleanText(body.location, 180);
    if (location.length < 2) errors.location = "Location is required.";
    else data.location = location;
  }

  if (!partial || body.land_type !== undefined) {
    const landType = cleanText(body.land_type, 90);
    if (landType.length < 2) errors.land_type = "Land type is required.";
    else data.land_type = landType;
  }

  if (!partial || body.land_size !== undefined) {
    data.land_size = cleanText(body.land_size, 100) || null;
  }

  if (!partial || body.address !== undefined) {
    data.address = cleanText(body.address, 300) || null;
  }

  if (!partial || body.description !== undefined) {
    data.description = cleanText(body.description, 8000) || "";
  }

  if (!partial || body.price !== undefined) {
    const raw = body.price;
    if (raw === null || raw === undefined || raw === "") {
      data.price = null;
    } else {
      const num = Number(raw);
      if (!Number.isFinite(num) || num < 0 || num > 999999999999) {
        errors.price = "Price must be a valid non-negative number in INR (or leave blank).";
      } else {
        data.price = num;
      }
    }
  }

  if (!partial || body.availability_status !== undefined) {
    const val = String(body.availability_status ?? "available");
    if (!AVAILABILITY.has(val)) errors.availability_status = "Invalid availability status.";
    else data.availability_status = val;
  }

  if (!partial || body.publication_status !== undefined) {
    const val = String(body.publication_status ?? "draft");
    if (!PUBLICATION.has(val)) errors.publication_status = "Invalid publication status.";
    else data.publication_status = val;
  }

  if (!partial || body.featured !== undefined) {
    data.featured = Boolean(body.featured);
  }

  if (!partial || body.highlights !== undefined) {
    const raw = body.highlights;
    const list: unknown[] = Array.isArray(raw)
      ? raw
      : typeof raw === "string"
        ? raw.split("\n")
        : [];
    const cleaned = list
      .map((item) => cleanText(item, 200))
      .filter(Boolean)
      .slice(0, 30);
    data.highlights = cleaned;
  }

  if (Object.keys(errors).length > 0) return { valid: false, errors };
  return { valid: true, data };
}

export function isSafeImageUrl(url: string): boolean {
  if (url.length > 1200) return false;
  if (url.startsWith("/") && !url.startsWith("//") && !url.includes("..")) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}
