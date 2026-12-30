import { NextResponse } from "next/server";
import { getSafeServerClient } from "@/lib/supabase/server";
import { SELLER_BUCKET } from "@/lib/data/enquiries";
import {
  MAX_SELLER_IMAGES,
  extensionForMime,
  validateImageFileContent,
} from "@/lib/security/file-validation";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`seller-images:${ip}`, 20, 10 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many image uploads. Please try again later or send images via WhatsApp." },
      { status: 429 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid upload request." }, { status: 400 });
  }

  const files = formData
    .getAll("files")
    .filter((entry): entry is File => entry instanceof File && entry.size > 0);

  if (files.length === 0) {
    return NextResponse.json({ ok: false, error: "No image files provided." }, { status: 400 });
  }
  if (files.length > MAX_SELLER_IMAGES) {
    return NextResponse.json(
      { ok: false, error: `Please upload a maximum of ${MAX_SELLER_IMAGES} images.` },
      { status: 400 }
    );
  }

  for (const file of files) {
    const err = await validateImageFileContent(file);
    if (err) {
      return NextResponse.json({ ok: false, error: err }, { status: 400 });
    }
  }

  const supabase = await getSafeServerClient();
  if (!supabase) {
    return NextResponse.json(
      { ok: false, error: "Image storage is not available right now." },
      { status: 503 }
    );
  }

  const uploadedPaths: string[] = [];
  const day = new Date().toISOString().slice(0, 10);

  for (const file of files) {
    const ext = extensionForMime(file.type) ?? "jpg";
    const path = `sellers/${day}/${crypto.randomUUID()}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    const { error } = await supabase.storage.from(SELLER_BUCKET).upload(path, buffer, {
      contentType: file.type,
      cacheControl: "3600",
      upsert: false,
    });

    if (error) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Image storage is not configured yet. Your text enquiry can still be saved, and you can share photos on WhatsApp.",
          code: "BUCKET_NOT_READY",
        },
        { status: 503 }
      );
    }
    uploadedPaths.push(path);
  }

  return NextResponse.json({ ok: true, paths: uploadedPaths });
}
