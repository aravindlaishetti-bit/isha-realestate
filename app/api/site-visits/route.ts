import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getCustomerAdminClient } from "@/lib/customer/supabase";
import {
  CUSTOMER_COOKIE_NAME,
  verifyCustomerSessionToken,
} from "@/lib/customer/session";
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

  const blocked = guardPublicSubmission(request, "site-visits", body.website, 6, 10 * 60 * 1000);
  if (blocked) return blocked;

  const name = cleanText(body.name, 120);
  const phone = cleanText(body.phone, 30);
  const email = normalizeEmail(body.email);
  const property = cleanText(body.property, 220);
  const preferredDate = cleanText(body.preferredDate, 10);
  const preferredTime = cleanText(body.preferredTime, 60);
  const message = cleanText(body.message, 4000);

  const fieldErrors: Record<string, string> = {};
  if (name.length < 2) fieldErrors.name = "Please enter your name.";
  if (!isValidPhone(phone)) fieldErrors.phone = "Please enter a valid phone number.";
  if (email && !isValidEmail(email)) fieldErrors.email = "Please enter a valid email address.";
  if (preferredDate && !/^\d{4}-\d{2}-\d{2}$/.test(preferredDate)) {
    fieldErrors.preferredDate = "Please choose a valid visit date.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return NextResponse.json(
      { ok: false, error: "Please review the highlighted fields.", fieldErrors },
      { status: 400 }
    );
  }

  try {
    const cookieStore = await cookies();
    const customer = verifyCustomerSessionToken(
      cookieStore.get(CUSTOMER_COOKIE_NAME)?.value
    );

    const supabase = getCustomerAdminClient();

    const { error } = await supabase.from("site_visit_requests").insert({
      customer_id: customer?.id ?? null,
      customer_name: name,
      phone,
      email: email || null,
      property: property || null,
      preferred_date: preferredDate || null,
      preferred_time: preferredTime || null,
      message: message || null,
      status: "new",
    });

    if (error) {
      console.error("Site visit insert failed:", error.code, error.message);
      return NextResponse.json(
        {
          ok: false,
          error:
            "We could not save your site visit request online right now. Please confirm your visit via WhatsApp below.",
        },
        { status: 503 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Site visit API failed:", error);
    return NextResponse.json(
      {
        ok: false,
        error:
          "Online site visit booking is temporarily unavailable. Please request your visit on WhatsApp below.",
      },
      { status: 503 }
    );
  }
}
