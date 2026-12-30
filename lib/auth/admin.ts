import type { SupabaseClient, User } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { getSafeServerClient } from "@/lib/supabase/server";

/**
 * Server-side administrator verification.
 * Trusts ONLY Supabase Auth getUser() (cryptographically verified by Supabase Auth)
 * plus membership in the protected public.admin_users allowlist.
 * NEVER trusts user_metadata, app_metadata client claims or client-supplied roles.
 */
export async function checkAdminMembership(
  supabase: SupabaseClient,
  userId: string
): Promise<boolean> {
  try {
    const { data, error } = await supabase
      .from("admin_users")
      .select("user_id, is_active")
      .eq("user_id", userId)
      .maybeSingle();

    if (error || !data) return false;
    const row = data as unknown as { is_active?: boolean | null };
    return row.is_active !== false;
  } catch {
    return false;
  }
}

export type AdminApiContext =
  | { ok: true; supabase: SupabaseClient; user: User }
  | { ok: false; status: 401 | 403 | 503; error: string };

export async function requireAdmin(): Promise<AdminApiContext> {
  const supabase = await getSafeServerClient();
  if (!supabase) {
    return { ok: false, status: 503, error: "Supabase is not configured on the server." };
  }

  try {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return { ok: false, status: 401, error: "Authentication required." };
    }

    const isAdmin = await checkAdminMembership(supabase, user.id);
    if (!isAdmin) {
      return { ok: false, status: 403, error: "Administrator privileges required." };
    }

    return { ok: true, supabase, user };
  } catch {
    return { ok: false, status: 401, error: "Unable to verify session." };
  }
}

export type AdminApiGuardResult =
  | { supabase: SupabaseClient; user: User }
  | { response: NextResponse };

export async function adminApiGuard(): Promise<AdminApiGuardResult> {
  const res = await requireAdmin();
  if (!res.ok) {
    return {
      response: NextResponse.json(
        { ok: false, error: res.error },
        { status: res.status }
      ),
    };
  }
  return { supabase: res.supabase, user: res.user };
}

/** Server layout / page guard — redirects non-admins away from admin pages. */
export async function requireAdminPage(currentPath = "/admin/dashboard"): Promise<{
  supabase: SupabaseClient;
  user: User;
}> {
  const supabase = await getSafeServerClient();
  if (!supabase) {
    redirect("/admin/login?error=config");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/admin/login?next=${encodeURIComponent(currentPath)}`);
  }

  const isAdmin = await checkAdminMembership(supabase, user.id);
  if (!isAdmin) {
    redirect("/admin/login?error=unauthorized");
  }

  return { supabase, user };
}
