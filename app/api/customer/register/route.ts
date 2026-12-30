import { NextResponse } from "next/server";
import { getCustomerAdminClient } from "@/lib/customer/supabase";
import { createCustomerSessionToken, CUSTOMER_COOKIE_NAME, CUSTOMER_SESSION_MAX_AGE } from "@/lib/customer/session";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { cleanText } from "@/lib/utils";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`customer-register:${ip}`, 5, 15 * 60 * 1000);

  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  try {
    const body = await request.json();
    const fullName = cleanText(body?.fullName, 120).replace(/\s+/g, " ");
    const phone = typeof body?.phone === "string"
      ? body.phone.replace(/\D/g, "")
      : "";

    if (fullName.length < 2 || fullName.length > 120) {
      return NextResponse.json({ error: "Please enter a valid full name." }, { status: 400 });
    }

    if (!/^[0-9]{10,15}$/.test(phone)) {
      return NextResponse.json({ error: "Please enter a valid mobile number." }, { status: 400 });
    }

    const supabase = getCustomerAdminClient();
    const { data, error } = await supabase.rpc("register_customer", {
      p_full_name: fullName,
      p_phone: phone,
    });

    if (error) {
      console.error("Customer registration database error:", error.message);
      return NextResponse.json({ error: "Unable to create your account right now." }, { status: 500 });
    }

    if (data !== true) {
      return NextResponse.json(
        { error: "This mobile number is already registered. Please sign in." },
        { status: 409 }
      );
    }

    const { data: customer, error: lookupError } = await supabase.rpc("lookup_customer", {
      p_full_name: fullName,
      p_phone: phone,
    });

    if (lookupError || !customer) {
      console.error("Customer registration lookup failed.");
      return NextResponse.json({ error: "Account created. Please sign in." }, { status: 201 });
    }

    const token = createCustomerSessionToken(customer);
    const response = NextResponse.json({ success: true });

    response.cookies.set(CUSTOMER_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: CUSTOMER_SESSION_MAX_AGE,
    });

    return response;
  } catch (error) {
    console.error("Customer registration failed:", error);
    return NextResponse.json({ error: "Unable to process registration right now." }, { status: 500 });
  }
}
