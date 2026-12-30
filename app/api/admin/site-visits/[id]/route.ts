import { NextResponse } from "next/server";
import { adminApiGuard } from "@/lib/auth/admin";
import { updateAdminRecord } from "@/lib/data/admin-status";
import { cleanText } from "@/lib/utils";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, ctx: Ctx) {
  const auth = await adminApiGuard();
  if ("response" in auth) return auth.response;
  const { id } = await ctx.params;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  const patch: { status?: string; admin_notes?: string | null } = {};
  if (typeof body.status === "string") patch.status = body.status;
  if (body.admin_notes !== undefined) {
    patch.admin_notes = cleanText(body.admin_notes, 4000) || null;
  }

  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ ok: false, error: "Nothing to update." }, { status: 400 });
  }

  const res = await updateAdminRecord(auth.supabase, "site_visit_requests", id, patch);
  if (!res.ok) {
    return NextResponse.json({ ok: false, error: res.error }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: Request, ctx: Ctx) {
  const auth = await adminApiGuard();
  if ("response" in auth) return auth.response;
  const { id } = await ctx.params;

  const { error } = await auth.supabase.from("site_visit_requests").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ ok: false, error: "Could not delete site visit request." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
