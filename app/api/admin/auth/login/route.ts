import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { checkAdminMembership } from "@/lib/auth/admin";
import { getClientIp, checkRateLimit } from "@/lib/security/rate-limit";
import { isValidEmail, normalizeEmail } from "@/lib/utils";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`admin-login:${ip}`, 8, 10 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many login attempts. Please wait a few minutes and try again." },
      { status: 429 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  const email = normalizeEmail(body.email);
  const password = typeof body.password === "string" ? body.password : "";

  if (!isValidEmail(email) || password.length < 6 || password.length > 200) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid email and password." },
      { status: 400 }
    );
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error || !data.user) {
      console.error("[ADMIN LOGIN DIAGNOSTIC]", error?.message ?? "No user returned");
      const msg = error?.message ?? "";
      const friendly = /email not confirmed/i.test(msg)
        ? "This email address has not been confirmed yet."
        : "Invalid email or password. Please check your credentials and try again.";
      return NextResponse.json({ ok: false, error: friendly }, { status: 401 });
    }

    const isAdmin = await checkAdminMembership(supabase, data.user.id);
    if (!isAdmin) {
      // Sign out immediately â€” non-admin accounts never receive an admin session here.
      await supabase.auth.signOut();
      return NextResponse.json(
        {
          ok: false,
          error:
            "Access denied. This account is not authorized for administrator access.",
        },
        { status: 403 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unable to reach authentication service. Please try again." },
      { status: 503 }
    );
  }
}

