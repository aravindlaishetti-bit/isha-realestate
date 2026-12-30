import { NextResponse } from "next/server";
import { adminApiGuard } from "@/lib/auth/admin";
import { cleanText } from "@/lib/utils";
import { isSafeImageUrl } from "@/lib/validation/property";

type Ctx = { params: Promise<{ id: string }> };

function isSafeStoragePath(path: string): boolean {
  return (
    path.length >= 5 &&
    path.length <= 400 &&
    !path.includes("..") &&
    !path.startsWith("/") &&
    /^[a-zA-Z0-9/_\-.]+$/.test(path)
  );
}

export async function POST(request: Request, ctx: Ctx) {
  const auth = await adminApiGuard();
  if ("response" in auth) return auth.response;
  const { id: propertyId } = await ctx.params;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  const imageUrl = cleanText(body.image_url, 1200);
  const storagePath = cleanText(body.storage_path, 400) || null;
  const altText = cleanText(body.alt_text, 200) || null;
  const sortOrder = Number(body.sort_order ?? 0);

  if (!isSafeImageUrl(imageUrl)) {
    return NextResponse.json({ ok: false, error: "Please provide a valid https:// or local /images URL." }, { status: 400 });
  }
  if (storagePath && !isSafeStoragePath(storagePath)) {
    return NextResponse.json({ ok: false, error: "Invalid storage path." }, { status: 400 });
  }

  const id = crypto.randomUUID();
  const { error } = await auth.supabase.from("property_images").insert({
    id,
    property_id: propertyId,
    image_url: imageUrl,
    storage_path: storagePath,
    alt_text: altText,
    sort_order: Number.isFinite(sortOrder) ? Math.max(0, Math.min(10000, Math.trunc(sortOrder))) : 0,
  });

  if (error) {
    console.error("Property image insert failed:", error.code, error.message);
    return NextResponse.json(
      { ok: false, error: `Could not save image reference: ${error.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, id });
}

export async function PUT(request: Request, ctx: Ctx) {
  const auth = await adminApiGuard();
  if ("response" in auth) return auth.response;
  const { id: propertyId } = await ctx.params;

  let body: { updates?: Array<{ id?: string; sort_order?: number; alt_text?: string }> };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  const updates = Array.isArray(body.updates) ? body.updates.slice(0, 50) : [];
  for (const u of updates) {
    if (typeof u.id !== "string" || !u.id) continue;
    const patch: Record<string, unknown> = {};
    if (typeof u.sort_order === "number" && Number.isFinite(u.sort_order)) {
      patch.sort_order = Math.max(0, Math.trunc(u.sort_order));
    }
    if (u.alt_text !== undefined) {
      patch.alt_text = cleanText(u.alt_text, 200) || null;
    }
    if (Object.keys(patch).length === 0) continue;
    const { error } = await auth.supabase
      .from("property_images")
      .update(patch)
      .eq("id", u.id)
      .eq("property_id", propertyId);
    if (error) {
      return NextResponse.json({ ok: false, error: "Could not update image order." }, { status: 500 });
    }
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request, ctx: Ctx) {
  const auth = await adminApiGuard();
  if ("response" in auth) return auth.response;
  const { id: propertyId } = await ctx.params;
  const imageId = new URL(request.url).searchParams.get("imageId");

  if (!imageId) {
    return NextResponse.json({ ok: false, error: "imageId is required." }, { status: 400 });
  }

  const { data: row } = await auth.supabase
    .from("property_images")
    .select("storage_path")
    .eq("id", imageId)
    .eq("property_id", propertyId)
    .maybeSingle();

  const { error } = await auth.supabase
    .from("property_images")
    .delete()
    .eq("id", imageId)
    .eq("property_id", propertyId);

  if (error) {
    return NextResponse.json({ ok: false, error: "Could not delete image." }, { status: 500 });
  }

  const storagePath = (row as { storage_path?: string | null } | null)?.storage_path;
  if (storagePath && !storagePath.startsWith("sellers/")) {
    await auth.supabase.storage.from("property-images").remove([storagePath]);
  }

  return NextResponse.json({ ok: true });
}
