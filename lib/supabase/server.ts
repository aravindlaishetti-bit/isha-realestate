import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "./env";

/**
 * Server Supabase client bound to the current user's session cookies.
 * Uses only the public anon/publishable key — authorization is enforced by
 * Supabase Auth and Postgres Row Level Security (RLS).
 */
export async function createClient(): Promise<SupabaseClient> {
  const cookieStore = await cookies();

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Cookie updates from Server Components are handled by proxy.ts.
        }
      },
    },
  });
}

/** Returns null when Supabase env vars are missing, so public pages never crash. */
export async function getSafeServerClient(): Promise<SupabaseClient | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    return await createClient();
  } catch {
    return null;
  }
}
