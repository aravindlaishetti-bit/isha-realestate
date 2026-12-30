import { NextResponse } from "next/server";
import { adminApiGuard } from "@/lib/auth/admin";
import {
  extensionForMime,
  validateImageFileContent,
} from "@/lib/security/file-validation";
import { checkRateLimit } from "@/lib/security/rate-limit";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const auth = await adminApiGuard();
  if ("response" in auth) return auth.response;

  const rate = checkRateLimit(`admin-upload:${auth.user.id}`, 120, 10 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: "Upload rate limit reached. Please try again shortly." },
      { status: 429 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid upload request." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ ok: false, error: "No file provided." }, { status: 400 });
  }

  const validationError = await validateImageFileContent(file);
  if (validationError) {
    return NextResponse.json({ ok: false, error: validationError }, { status: 400 });
  }

  const rawFolder = typeof formData.get("propertyId") === "string" ? String(formData.get("propertyId")) : "unassigned";
  const folder = rawFolder.replace(/[^a-zA-Z0-9-]/g, "") || "unassigned";
  const ext = extensionForMime(file.type) ?? "jpg";
  const storagePath = `properties/${folder}/${crypto.randomUUID()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error } = await auth.supabase.storage
    .from("property-images")
    .upload(storagePath, buffer, {
      contentType: file.type,
      cacheControl: "31536000",
      upsert: false,
    });

  if (error) {
    console.error("Storage upload failed:", error.message);
    return NextResponse.json(
      {
        ok: false,
        error:
          "Image upload failed. Please confirm the 'property-images' bucket and SQL policies have been created in Supabase.",
      },
      { status: 500 }
    );
  }

  const { data } = auth.supabase.storage
    .from("property-images")
    .getPublicUrl(storagePath);

  return NextResponse.json({
    ok: true,
    storage_path: storagePath,
    image_url: data.publicUrl,
  });
}
