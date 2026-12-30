import { NextResponse } from "next/server";
import { getCustomerAdminClient } from "@/lib/customer/supabase";
import { createCustomerSessionToken, CUSTOMER_COOKIE_NAME, CUSTOMER_SESSION_MAX_AGE } from "@/lib/customer/session";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { cleanText } from "@/lib/utils";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`customer-login:${ip}`, 8, 15 * 60 * 1000);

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

    if (fullName.length < 2 || fullName.length > 120 || !/^[0-9]{10,15}$/.test(phone)) {
      return NextResponse.json({ error: "Invalid name or mobile number." }, { status: 400 });
    }

    const supabase = getCustomerAdminClient();
    const { data: customer, error } = await supabase.rpc("lookup_customer", {
      p_full_name: fullName,
      p_phone: phone,
    });

    if (error) {
      console.error("Customer login database error:", error.message);
      return NextResponse.json({ error: "Unable to sign in right now." }, { status: 500 });
    }

    if (!customer) {
      return NextResponse.json(
        { error: "Name or mobile number is incorrect. Please check and try again." },
        { status: 401 }
      );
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
    console.error("Customer login failed:", error);
    return NextResponse.json({ error: "Unable to process login right now." }, { status: 500 });
  }
}
