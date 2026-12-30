import type { SupabaseClient } from "@supabase/supabase-js";

const ALLOWED: Record<string, Set<string>> = {
  enquiries: new Set(["new", "contacted", "qualified", "closed"]),
  contact_messages: new Set(["new", "read", "replied", "closed"]),
  site_visit_requests: new Set(["new", "confirmed", "completed", "cancelled"]),
};

export function isAllowedStatus(table: string, status: string): boolean {
  return ALLOWED[table]?.has(status.toLowerCase()) ?? false;
}

/**
 * Updates status / admin_notes on an admin-managed table, tolerating pre-existing
 * check constraints (lowercase vs Title case) and missing admin_notes column.
 */
export async function updateAdminRecord(
  supabase: SupabaseClient,
  table: string,
  id: string | number,
  patch: { status?: string; admin_notes?: string | null }
): Promise<{ ok: boolean; error?: string }> {
  const payload: Record<string, unknown> = { ...patch };

  if (typeof patch.status === "string") {
    if (!isAllowedStatus(table, patch.status)) {
      return { ok: false, error: "Invalid status value." };
    }
    payload.status = patch.status.toLowerCase();
  }

  let triedTitleCase = false;
  let droppedNotes = false;

  for (let attempt = 0; attempt < 5; attempt++) {
    const { error } = await supabase.from(table).update(payload).eq("id", id);
    if (!error) return { ok: true };

    const code = error.code ?? "";
    const msg = error.message ?? "";

    if (code === "23514" && payload.status && !triedTitleCase) {
      triedTitleCase = true;
      const s = String(payload.status);
      payload.status = s.charAt(0).toUpperCase() + s.slice(1);
      continue;
    }

    if ((code === "PGRST204" || code === "42703") && "admin_notes" in payload && !droppedNotes) {
      droppedNotes = true;
      delete payload.admin_notes;
      if (typeof patch.admin_notes === "string" && patch.admin_notes.trim()) {
        // If admin_notes column doesn't exist on legacy tables, skip notes-only updates gracefully.
        if (!("status" in payload)) {
          return { ok: false, error: "Internal notes column is not present on this table yet. Run the SQL migration to add it." };
        }
      }
      continue;
    }

    if (code === "PGRST205" || code === "42P01") {
      return { ok: false, error: "Database table does not exist yet. Please run the Supabase SQL migration." };
    }

    console.error(`Admin update failed on ${table}:`, code, msg);
    return { ok: false, error: "Could not save changes. Please try again." };
  }

  return { ok: false, error: "Could not save changes." };
}
