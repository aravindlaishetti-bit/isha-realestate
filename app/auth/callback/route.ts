import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSafeRedirectPath } from "@/lib/utils";

/**
 * Handles Supabase email confirmation / password recovery / PKCE code exchange.
 * Configure this URL in Supabase Dashboard -> Authentication -> URL Configuration:
 *   - Site URL: https://your-domain.com
 *   - Redirect URLs: https://your-domain.com/auth/callback, http://localhost:3000/auth/callback
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const type = url.searchParams.get("type");
  const next = getSafeRedirectPath(url.searchParams.get("next"), "/");

  if (code) {
    try {
      const supabase = await createClient();
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        // Password recovery links should land on the reset-password page.
        if (type === "recovery") {
          return NextResponse.redirect(new URL("/reset-password", url.origin));
        }
        return NextResponse.redirect(new URL(next, url.origin));
      }
    } catch {
      // fall through to error redirect
    }
  }

  const loginUrl = new URL("/login", url.origin);
  loginUrl.searchParams.set("error", "auth_callback_failed");
  return NextResponse.redirect(loginUrl);
}
