import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getCustomerAdminClient } from "@/lib/customer/supabase";
import {
  CUSTOMER_COOKIE_NAME,
  verifyCustomerSessionToken,
} from "@/lib/customer/session";
import { insertPublicEnquiry } from "@/lib/data/enquiries";
import { guardPublicSubmission } from "@/lib/security/rate-limit";
import { cleanText, isValidEmail, isValidPhone, normalizeEmail } from "@/lib/utils";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: Record<string, unknown>;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const blocked = guardPublicSubmission(request, "enquiries", body.website, 6, 10 * 60 * 1000);
  if (blocked) return blocked;

  const intent = body.intent === "sell" ? "sell" : body.intent === "buy" ? "buy" : null;
  const name = cleanText(body.name, 120);
  const phone = cleanText(body.phone, 30);
  const location = cleanText(body.location, 180);
  const landType = cleanText(body.landType, 90);
  const size = cleanText(body.size, 90);
  const budget = cleanText(body.budget, 100);
  const email = normalizeEmail(body.email);
  const message = cleanText(body.message, 4000);

  const fieldErrors: Record<string, string> = {};
  if (!intent) fieldErrors.intent = "Please select an enquiry type.";
  if (name.length < 2) fieldErrors.name = "Please enter your full name.";
  if (!isValidPhone(phone)) fieldErrors.phone = "Please enter a valid phone number.";
  if (location.length < 2) fieldErrors.location = "Please enter a property location or preferred area.";
  if (email && !isValidEmail(email)) fieldErrors.email = "Please enter a valid email address.";
  if (body.message && String(body.message).length > 4000) {
    fieldErrors.message = "Message is too long (maximum 4,000 characters).";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return NextResponse.json(
      { ok: false, error: "Please review the highlighted fields.", fieldErrors },
      { status: 400 }
    );
  }

  const rawAttachments = Array.isArray(body.attachments) ? body.attachments : [];
  const attachments: string[] = [];

  for (const item of rawAttachments.slice(0, 5)) {
    if (
      typeof item === "string" &&
      item.length > 10 &&
      item.length <= 300 &&
      !item.includes("..") &&
      /^[a-zA-Z0-9/_\-.]+$/.test(item) &&
      !item.startsWith("/")
    ) {
      attachments.push(item);
    }
  }

  try {
    const cookieStore = await cookies();
    const customer = verifyCustomerSessionToken(
      cookieStore.get(CUSTOMER_COOKIE_NAME)?.value
    );

    const supabase = getCustomerAdminClient();

    const result = await insertPublicEnquiry(supabase, {
      intent: intent!,
      name,
      phone,
      location,
      landType,
      size,
      budget,
      email,
      message,
      attachments: attachments.filter((p) => p.startsWith("sellers/")),
      customerId: customer?.id ?? null,
    });

    if (!result.ok) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "We could not save your enquiry to the database right now. Please try again or send it directly on WhatsApp below.",
        },
        { status: 503 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Enquiry API failed:", error);
    return NextResponse.json(
      {
        ok: false,
        error:
          "Online enquiry saving is temporarily unavailable. You can still send your details via WhatsApp.",
      },
      { status: 503 }
    );
  }
}
