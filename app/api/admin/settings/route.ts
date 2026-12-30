import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { adminApiGuard } from "@/lib/auth/admin";
import { cleanText, isValidEmail, normalizeEmail } from "@/lib/utils";

export async function PUT(request: Request) {
  const auth = await adminApiGuard();
  if ("response" in auth) return auth.response;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  const businessPhone = cleanText(body.business_phone, 30);
  const whatsappNumber = cleanText(body.whatsapp_number, 30);
  const businessEmail = normalizeEmail(body.business_email);
  const instagramUrl = cleanText(body.instagram_url, 300);
  const tagline = cleanText(body.tagline, 200);
  const locationText = cleanText(body.location_text, 200);
  const notificationEmail = normalizeEmail(body.notification_email);
  const privateNotes = cleanText(body.private_notes, 4000);

  if (businessEmail && !isValidEmail(businessEmail)) {
    return NextResponse.json({ ok: false, error: "Please enter a valid business email address." }, { status: 400 });
  }
  if (notificationEmail && !isValidEmail(notificationEmail)) {
    return NextResponse.json({ ok: false, error: "Please enter a valid notification email address." }, { status: 400 });
  }
  if (instagramUrl) {
    try {
      const u = new URL(instagramUrl);
      if (u.protocol !== "https:") throw new Error("https required");
    } catch {
      return NextResponse.json({ ok: false, error: "Instagram URL must be a valid https:// link." }, { status: 400 });
    }
  }

  const { error } = await auth.supabase.from("site_settings").upsert(
    {
      id: 1,
      business_phone: businessPhone || null,
      whatsapp_number: whatsappNumber || null,
      business_email: businessEmail || null,
      instagram_url: instagramUrl || null,
      tagline: tagline || null,
      location_text: locationText || null,
      notification_email: notificationEmail || null,
      private_notes: privateNotes || null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );

  if (error) {
    console.error("Settings update failed:", error.code, error.message);
    return NextResponse.json(
      { ok: false, error: "Could not save settings. Please verify the SQL migration has been run." },
      { status: 500 }
    );
  }

  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
