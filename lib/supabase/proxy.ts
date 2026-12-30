import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "./env";

function isProtectedApi(pathname: string): boolean {
  return (
    pathname.startsWith("/api/admin") &&
    pathname !== "/api/admin/auth/login" &&
    pathname !== "/api/admin/auth/logout"
  );
}

const PROTECTED_ADMIN_PREFIXES = [
  "/admin/dashboard",
  "/admin/properties",
  "/admin/enquiries",
  "/admin/contact-messages",
  "/admin/site-visits",
  "/admin/chatbot",
  "/admin/settings",
];

function isProtectedAdminPage(pathname: string): boolean {
  return (
    pathname === "/admin" ||
    PROTECTED_ADMIN_PREFIXES.some(
      (p) => pathname === p || pathname.startsWith(`${p}/`)
    )
  );
}

/**
 * Refreshes Supabase auth cookies and protects admin routes.
 * Customer account authentication is handled separately
 * through the signed customer session cookie.
 */
export async function updateSession(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  if (!isSupabaseConfigured()) {
    if (isProtectedApi(pathname)) {
      return NextResponse.json(
        { error: "Supabase is not configured on the server." },
        { status: 503 }
      );
    }

    if (isProtectedAdminPage(pathname)) {
      const url = request.nextUrl.clone();
      url.pathname = "/admin/login";
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }

    return NextResponse.next({ request });
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );

        supabaseResponse = NextResponse.next({ request });

        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (isProtectedApi(pathname) && !user) {
    const res = NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
    supabaseResponse.cookies.getAll().forEach((c) => res.cookies.set(c));
    return res;
  }

  if (isProtectedAdminPage(pathname) && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.searchParams.set("next", pathname);

    const redirectRes = NextResponse.redirect(url);
    supabaseResponse.cookies.getAll().forEach((c) =>
      redirectRes.cookies.set(c)
    );
    return redirectRes;
  }

  return supabaseResponse;
}
