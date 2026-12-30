import { NextResponse } from "next/server";
import { getSafeServerClient } from "@/lib/supabase/server";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { cleanText } from "@/lib/utils";

interface IncomingChatMessage {
  sender?: unknown;
  content?: unknown;
  suggestions?: unknown;
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`chatbot-log:${ip}`, 60, 10 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json({ ok: false }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const sessionId = typeof body.sessionId === "string" ? body.sessionId : "";
  if (!UUID_RE.test(sessionId)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const rawMessages = Array.isArray(body.messages) ? (body.messages as IncomingChatMessage[]) : [];
  if (rawMessages.length === 0 || rawMessages.length > 12) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const cleaned: Array<{
    sender: "user" | "bot";
    content: string;
    metadata: Record<string, unknown>;
  }> = [];

  for (const m of rawMessages) {
    const sender: "user" | "bot" | null =
      m.sender === "bot" ? "bot" : m.sender === "user" ? "user" : null;
    const content = cleanText(m.content, 2000);
    if (!sender || !content) continue;
    const suggestions = Array.isArray(m.suggestions)
      ? m.suggestions
          .filter((s): s is string => typeof s === "string")
          .slice(0, 8)
          .map((s) => cleanText(s, 80))
      : [];
    cleaned.push({
      sender,
      content,
      metadata: suggestions.length > 0 ? { suggestions } : {},
    });
  }

  if (cleaned.length === 0) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const supabase = await getSafeServerClient();
  if (!supabase) {
    return NextResponse.json({ ok: false }, { status: 200 });
  }

  try {
    const visitorLabel = cleanText(body.visitorLabel, 120) || null;

    // Conversation ID equals session UUID so anonymous clients never need SELECT rights.
    const { error: convError } = await supabase.from("chatbot_conversations").insert({
      id: sessionId,
      session_id: sessionId,
      visitor_label: visitorLabel,
    });

    // 23505 = already exists, which is expected for ongoing conversations.
    if (convError && convError.code !== "23505") {
      console.error("Chatbot conversation log skipped:", convError.code);
      return NextResponse.json({ ok: false }, { status: 200 });
    }

    const { error: msgError } = await supabase.from("chatbot_messages").insert(
      cleaned.map((m) => ({
        id: crypto.randomUUID(),
        conversation_id: sessionId,
        sender: m.sender,
        content: m.content,
        metadata: m.metadata,
      }))
    );

    if (msgError) {
      console.error("Chatbot message log skipped:", msgError.code);
      return NextResponse.json({ ok: false }, { status: 200 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    // Persistence is best-effort — never disrupt the local chatbot.
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
