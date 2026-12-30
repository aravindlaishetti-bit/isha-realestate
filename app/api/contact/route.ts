import { NextResponse } from "next/server";
import { getSafeServerClient } from "@/lib/supabase/server";
import { guardPublicSubmission } from "@/lib/security/rate-limit";
import { cleanText, isValidEmail, isValidPhone, normalizeEmail } from "@/lib/utils";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const blocked = guardPublicSubmission(request, "contact", body.website, 6, 10 * 60 * 1000);
  if (blocked) return blocked;

  const name = cleanText(body.name, 120);
  const phone = cleanText(body.phone, 30);
  const email = normalizeEmail(body.email);
  const subject = cleanText(body.subject, 200);
  const message = cleanText(body.message, 4000);

  const fieldErrors: Record<string, string> = {};
  if (name.length < 2) fieldErrors.name = "Please enter your name.";
  if (!isValidPhone(phone)) fieldErrors.phone = "Please enter a valid phone number.";
  if (email && !isValidEmail(email)) fieldErrors.email = "Please enter a valid email address.";
  if (message.length < 2) fieldErrors.message = "Please enter your message.";
  if (String(body.subject ?? "").length > 200) fieldErrors.subject = "Subject is too long.";

  if (Object.keys(fieldErrors).length > 0) {
    return NextResponse.json(
      { ok: false, error: "Please review the highlighted fields.", fieldErrors },
      { status: 400 }
    );
  }

  const supabase = await getSafeServerClient();
  if (!supabase) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Online message saving is temporarily unavailable. Please send your message via WhatsApp or email below.",
      },
      { status: 503 }
    );
  }

  const { error } = await supabase.from("contact_messages").insert({
    name,
    phone,
    email: email || null,
    subject: subject || null,
    message,
    status: "new",
  });

  if (error) {
    console.error("Contact message insert failed:", error.code, error.message);
    return NextResponse.json(
      {
        ok: false,
        error:
          "We could not save your message online right now. Please send it directly via WhatsApp or email below — we will still receive it.",
      },
      { status: 503 }
    );
  }

  return NextResponse.json({ ok: true });
}
