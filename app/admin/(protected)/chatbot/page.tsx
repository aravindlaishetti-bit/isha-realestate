import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/auth/admin";
import { AdminChatbotViewer } from "@/components/admin/AdminChatbotViewer";
import { AdminSetupNotice } from "@/components/admin/AdminUi";
import type { ChatbotConversationRow } from "@/lib/types/admin";

export const metadata: Metadata = { title: "Chatbot Conversations" };
export const dynamic = "force-dynamic";

export default async function AdminChatbotPage() {
  const { supabase } = await requireAdminPage("/admin/chatbot");

  const { data, error } = await supabase
    .from("chatbot_conversations")
    .select("*, chatbot_messages(count)")
    .order("last_message_at", { ascending: false })
    .limit(500);

  const missing =
    error &&
    (["PGRST205", "42P01", "PGRST200"].includes(error.code ?? "") ||
      /does not exist/i.test(error.message ?? ""));

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow mb-3 flex items-center gap-3">
          <span className="inline-block h-px w-8 bg-gold-text" aria-hidden="true" />
          Visitor Interactions
        </p>
        <h1 className="font-serif-display text-4xl sm:text-5xl text-charcoal">Chatbot Conversations</h1>
        <p className="mt-3 text-[0.92rem] text-muted max-w-2xl">
          Recent conversations logged by the website chatbot. Review what visitors asked and follow up using the contact details they shared.
        </p>
      </div>
      {missing ? (
        <AdminSetupNotice />
      ) : error ? (
        <div className="border border-error/30 bg-white p-6 text-[0.92rem] text-error">
          Could not load chatbot conversations. Please refresh or verify your database setup.
        </div>
      ) : (
        <AdminChatbotViewer initialRows={(data ?? []) as unknown as ChatbotConversationRow[]} />
      )}
    </div>
  );
}
