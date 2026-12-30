import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { adminApiGuard } from "@/lib/auth/admin";
import { validatePropertyInput } from "@/lib/validation/property";

type Ctx = { params: Promise<{ id: string }> };

function revalidatePropertyPaths(slug?: string, previousSlug?: string) {
  for (const p of ["/", "/lands", "/properties", "/buy-land", "/sell-land", "/sitemap.xml"]) {
    revalidatePath(p);
  }
  if (slug) revalidatePath(`/properties/${slug}`);
  if (previousSlug && previousSlug !== slug) revalidatePath(`/properties/${previousSlug}`);
}

export async function GET(_request: Request, ctx: Ctx) {
  const auth = await adminApiGuard();
  if ("response" in auth) return auth.response;
  const { id } = await ctx.params;

  const { data, error } = await auth.supabase
    .from("properties")
    .select("*, property_images(*)")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json({ ok: false, error: "Property not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true, property: data });
}

export async function PATCH(request: Request, ctx: Ctx) {
  const auth = await adminApiGuard();
  if ("response" in auth) return auth.response;
  const { id } = await ctx.params;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  // Only allow whitelisted fields through validation.
  const allowedKeys = new Set([
    "title",
    "slug",
    "location",
    "land_type",
    "land_size",
    "address",
    "description",
    "price",
    "availability_status",
    "publication_status",
    "featured",
    "highlights",
  ]);
  const filtered: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(body)) {
    if (allowedKeys.has(k)) filtered[k] = v;
  }

  if (Object.keys(filtered).length === 0) {
    return NextResponse.json({ ok: false, error: "No fields to update." }, { status: 400 });
  }

  const parsed = validatePropertyInput(filtered, true);
  if (!parsed.valid) {
    return NextResponse.json(
      { ok: false, error: "Please fix the highlighted fields.", errors: parsed.errors },
      { status: 400 }
    );
  }

  parsed.data.updated_at = new Date().toISOString();

  const { data: existing } = await auth.supabase
    .from("properties")
    .select("slug")
    .eq("id", id)
    .maybeSingle();
  const previousSlug =
    existing && typeof (existing as { slug?: unknown }).slug === "string"
      ? (existing as { slug: string }).slug
      : undefined;

  const { error } = await auth.supabase.from("properties").update(parsed.data).eq("id", id);

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        { ok: false, error: "This slug is already used by another property.", errors: { slug: "Slug must be unique." } },
        { status: 409 }
      );
    }
    console.error("Property update failed:", error.code, error.message);
    return NextResponse.json(
      { ok: false, error: `Could not update property: ${error.message}` },
      { status: 500 }
    );
  }

  const slug = typeof parsed.data.slug === "string" ? parsed.data.slug : previousSlug;
  revalidatePropertyPaths(slug, previousSlug);

  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: Request, ctx: Ctx) {
  const auth = await adminApiGuard();
  if ("response" in auth) return auth.response;
  const { id } = await ctx.params;

  // Collect storage objects first so we can clean up bucket files too.
  const { data: imageRows } = await auth.supabase
    .from("property_images")
    .select("storage_path")
    .eq("property_id", id);

  const { data: propRow } = await auth.supabase
    .from("properties")
    .select("slug")
    .eq("id", id)
    .maybeSingle();
  const deletedSlug =
    propRow && typeof (propRow as { slug?: unknown }).slug === "string"
      ? (propRow as { slug: string }).slug
      : undefined;

  const storagePaths = ((imageRows ?? []) as Array<{ storage_path: string | null }>)
    .map((r) => r.storage_path)
    .filter((p): p is string => typeof p === "string" && p.length > 0 && !p.startsWith("sellers/"));

  const { error } = await auth.supabase.from("properties").delete().eq("id", id);
  if (error) {
    console.error("Property delete failed:", error.code, error.message);
    return NextResponse.json(
      { ok: false, error: `Could not delete property: ${error.message}` },
      { status: 500 }
    );
  }

  if (storagePaths.length > 0) {
    await auth.supabase.storage.from("property-images").remove(storagePaths);
  }

  revalidatePropertyPaths(deletedSlug, deletedSlug);
  return NextResponse.json({ ok: true });
}
