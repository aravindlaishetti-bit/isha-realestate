import { NextResponse } from "next/server";
import { adminApiGuard } from "@/lib/auth/admin";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  const auth = await adminApiGuard();
  if ("response" in auth) return auth.response;
  const { id } = await ctx.params;

  const { data, error } = await auth.supabase
    .from("chatbot_messages")
    .select("id, conversation_id, sender, content, metadata, created_at")
    .eq("conversation_id", id)
    .order("created_at", { ascending: true })
    .limit(500);

  if (error) {
    return NextResponse.json({ ok: false, error: "Could not load messages." }, { status: 500 });
  }

  return NextResponse.json({ ok: true, messages: data ?? [] });
}

export async function DELETE(_request: Request, ctx: Ctx) {
  const auth = await adminApiGuard();
  if ("response" in auth) return auth.response;
  const { id } = await ctx.params;

  const { error } = await auth.supabase
    .from("chatbot_conversations")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json({ ok: false, error: "Could not delete conversation." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
