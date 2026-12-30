import type { SupabaseClient } from "@supabase/supabase-js";
import { getSafeServerClient } from "@/lib/supabase/server";
import { formatINR } from "@/lib/utils";
import type {
  Property,
  PropertyImageRow,
  PropertyStatus,
} from "@/lib/properties";
import type { AdminPropertyRow } from "@/lib/types/admin";

export interface PublishedResult {
  properties: Property[];
  unavailable: boolean;
  message?: string;
}

function normalizeAvailability(value: string | null | undefined): PropertyStatus {
  const v = (value ?? "available").toLowerCase();
  if (v === "sold") return "sold";
  if (v === "coming-soon" || v === "coming_soon" || v === "upcoming") return "coming-soon";
  return "available";
}

export function sortPropertyImages(images: PropertyImageRow[]): PropertyImageRow[] {
  return [...images].sort((a, b) => {
    const orderA = a.sort_order ?? 0;
    const orderB = b.sort_order ?? 0;
    if (orderA !== orderB) return orderA - orderB;
    return (a.created_at ?? "").localeCompare(b.created_at ?? "");
  });
}

export function mapRowToProperty(
  row: Partial<AdminPropertyRow> & Record<string, unknown>
): Property {
  const rawImages = Array.isArray(row.property_images)
    ? (row.property_images as unknown as PropertyImageRow[])
    : [];
  const images = sortPropertyImages(rawImages)
    .map((img) => img.image_url)
    .filter((url): url is string => typeof url === "string" && url.length > 0);

  const priceNum =
    row.price !== null && row.price !== undefined && row.price !== ""
      ? Number(row.price)
      : null;
  const validPrice = priceNum !== null && Number.isFinite(priceNum) ? priceNum : null;

  const landType = String(row.land_type ?? "Land");
  const landSize = row.land_size ? String(row.land_size) : undefined;

  return {
    id: row.id ? String(row.id) : undefined,
    slug: String(row.slug ?? ""),
    title: String(row.title ?? "Property"),
    location: String(row.location ?? "Hyderabad, Telangana"),
    address: row.address ? String(row.address) : undefined,
    type: landType,
    landType,
    price: validPrice !== null ? formatINR(validPrice) : undefined,
    priceValue: validPrice,
    area: landSize,
    landSize,
    description: row.description ? String(row.description) : "",
    highlights: Array.isArray(row.highlights)
      ? (row.highlights as unknown[]).filter((h): h is string => typeof h === "string")
      : [],
    images,
    status: normalizeAvailability(
      (row.availability_status as string) ?? (row.status as string)
    ),
    featured: Boolean(row.featured),
    publicationStatus: row.publication_status === "draft" ? "draft" : "published",
    createdAt: row.created_at ? String(row.created_at) : undefined,
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

function isMissingSchemaError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === "PGRST205" ||
    error.code === "42P01" ||
    error.code === "PGRST200" ||
    /does not exist|schema cache/i.test(error.message ?? "")
  );
}

async function queryPublished(
  supabase: SupabaseClient,
  withImages: boolean,
  options?: { featuredOnly?: boolean; limit?: number }
): Promise<{ data: Property[]; missing: boolean }> {
  let query = supabase
    .from("properties")
    .select(
      withImages
        ? "*, property_images(id, image_url, storage_path, alt_text, sort_order, created_at)"
        : "*"
    )
    .eq("publication_status", "published")
    .order("featured", { ascending: false })
    .order("created_at", { ascending: false });

  if (options?.featuredOnly) {
    query = query.eq("featured", true);
  }
  if (options?.limit) {
    query = query.limit(options.limit);
  }

  const { data, error } = await query;

  if (error) {
    return { data: [], missing: isMissingSchemaError(error) };
  }

  return {
    data: ((data ?? []) as unknown as Array<Record<string, unknown>>).map((r) =>
      mapRowToProperty(r)
    ),
    missing: false,
  };
}

/** Fetch all published properties for public listings (never returns drafts). */
export async function getPublishedProperties(): Promise<PublishedResult> {
  const supabase = await getSafeServerClient();
  if (!supabase) {
    return {
      properties: [],
      unavailable: true,
      message: "Property database connection is not configured.",
    };
  }

  try {
    let res = await queryPublished(supabase, true);
    if (!res.missing && res.data.length === 0) {
      // Query succeeded with 0 rows — return real empty state.
      return { properties: res.data, unavailable: false };
    }
    // Retry without joined images in case relationship cache is stale.
    const fallback = await queryPublished(supabase, false);
    if (fallback.missing && res.missing) {
      return {
        properties: [],
        unavailable: true,
        message:
          "Property listings are being set up. Please enquire on WhatsApp for current availability.",
      };
    }
    res = fallback;
    return {
      properties: res.data,
      unavailable: res.missing,
      message: res.missing
        ? "Property listings could not be loaded right now. Please try again or contact us on WhatsApp."
        : undefined,
    };
  } catch {
    return {
      properties: [],
      unavailable: true,
      message: "We could not reach the property database right now. Please try again shortly.",
    };
  }
}

/** Featured published properties; falls back to newest published listings if none are flagged featured. */
export async function getFeaturedPublishedProperties(
  limit = 6
): Promise<PublishedResult> {
  const supabase = await getSafeServerClient();
  if (!supabase) {
    return {
      properties: [],
      unavailable: false,
    };
  }

  try {
    let featuredRes = await queryPublished(supabase, true, { featuredOnly: true, limit });
    if (featuredRes.missing) {
      featuredRes = await queryPublished(supabase, false, { featuredOnly: true, limit });
    }
    if (!featuredRes.missing && featuredRes.data.length > 0) {
      return { properties: featuredRes.data, unavailable: false };
    }

    let allRes = await queryPublished(supabase, true, { limit });
    if (allRes.missing) {
      allRes = await queryPublished(supabase, false, { limit });
    }
    return {
      properties: allRes.data,
      unavailable: allRes.missing,
    };
  } catch {
    return { properties: [], unavailable: false };
  }
}

/** Fetch a single published property by slug. Drafts/unpublished properties are never returned. */
export async function getPublishedPropertyBySlug(
  slug: string
): Promise<Property | null> {
  const supabase = await getSafeServerClient();
  if (!supabase || !slug) return null;

  try {
    let { data, error } = await supabase
      .from("properties")
      .select(
        "*, property_images(id, image_url, storage_path, alt_text, sort_order, created_at)"
      )
      .eq("slug", slug)
      .eq("publication_status", "published")
      .maybeSingle();

    if (error && isMissingSchemaError(error)) {
      const fallback = await supabase
        .from("properties")
        .select("*")
        .eq("slug", slug)
        .eq("publication_status", "published")
        .maybeSingle();
      data = fallback.data;
      error = fallback.error;
    }

    if (error || !data) return null;
    return mapRowToProperty(data as unknown as Record<string, unknown>);
  } catch {
    return null;
  }
}
