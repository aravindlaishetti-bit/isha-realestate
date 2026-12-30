"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bot, Loader2, MessageSquare, Search, Trash2, User } from "lucide-react";
import type { ChatbotConversationRow, ChatbotMessageRow } from "@/lib/types/admin";
import { formatDateTime } from "@/lib/utils";
import { ConfirmDialog } from "@/components/admin/AdminUi";

export function AdminChatbotViewer({ initialRows }: { initialRows: ChatbotConversationRow[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(initialRows);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatbotMessageRow[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<ChatbotConversationRow | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = rows.filter((r) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return `${r.visitor_label ?? ""} ${r.session_id}`.toLowerCase().includes(q);
  });

  const openConversation = async (id: string) => {
    setSelectedId(id);
    setMessages([]);
    setLoadingMessages(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/chatbot/${encodeURIComponent(id)}`);
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error || "Could not load messages.");
        return;
      }
      setMessages(json.messages as ChatbotMessageRow[]);
    } catch {
      setError("Network error while loading messages.");
    } finally {
      setLoadingMessages(false);
    }
  };

  const deleteConversation = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/chatbot/${encodeURIComponent(confirmDelete.id)}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error || "Could not delete conversation.");
        setConfirmDelete(null);
        return;
      }
      setRows((prev) => prev.filter((r) => r.id !== confirmDelete.id));
      if (selectedId === confirmDelete.id) {
        setSelectedId(null);
        setMessages([]);
      }
      setConfirmDelete(null);
      router.refresh();
    } finally {
      setDeleting(false);
    }
  };

  const selectedRow = rows.find((r) => r.id === selectedId) ?? null;

  return (
    <div className="space-y-4">
      {error && (
        <div className="p-4 border border-error/30 bg-white text-[0.86rem] text-error">{error}</div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[360px_minmax(0,1fr)] gap-6 items-start">
        <div className="bg-white border border-line overflow-hidden">
          <div className="p-4 border-b border-line">
            <label htmlFor="chat-search" className="field-label">Filter conversations</label>
            <div className="relative">
              <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                id="chat-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search visitor label..."
                className="field-input !pl-10"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <p className="p-6 text-[0.86rem] text-muted">
              {rows.length === 0 ? "No chatbot conversations logged yet." : "No matching conversations."}
            </p>
          ) : (
            <div className="divide-y divide-line max-h-[620px] overflow-y-auto">
              {filtered.map((r) => {
                const active = r.id === selectedId;
                const count = r.chatbot_messages?.[0]?.count ?? 0;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => openConversation(r.id)}
                    className={`w-full text-left px-5 py-4 transition-colors border-l-2 ${
                      active
                        ? "bg-gold-soft/40 border-gold"
                        : "border-transparent hover:bg-surface/60"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-[0.86rem] font-medium text-charcoal truncate">
                        {r.visitor_label || "Website Visitor"}
                      </p>
                      <span className="text-[0.68rem] font-semibold text-muted shrink-0">
                        {count} msg{count === 1 ? "" : "s"}
                      </span>
                    </div>
                    <p className="text-[0.74rem] text-muted mt-1.5">{formatDateTime(r.last_message_at)}</p>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white border border-line min-h-[460px] flex flex-col">
          {selectedRow ? (
            <>
              <div className="px-6 py-4 border-b border-line flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="text-[0.95rem] font-semibold text-charcoal truncate">
                    {selectedRow.visitor_label || "Website Visitor"}
                  </h2>
                  <p className="text-[0.74rem] text-muted mt-0.5">
                    Started {formatDateTime(selectedRow.created_at)} · Last active {formatDateTime(selectedRow.last_message_at)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(selectedRow)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 border border-error/20 text-error text-[0.68rem] font-semibold tracking-[0.08em] uppercase hover:bg-error/5 shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>

              <div className="flex-1 p-6 space-y-4 max-h-[560px] overflow-y-auto bg-surface/50">
                {loadingMessages ? (
                  <div className="flex items-center justify-center gap-2 py-20 text-muted text-[0.88rem]">
                    <Loader2 className="w-4 h-4 animate-spin" /> Loading messages...
                  </div>
                ) : messages.length === 0 ? (
                  <p className="text-center text-[0.88rem] text-muted py-16">No messages in this conversation.</p>
                ) : (
                  messages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex gap-3 ${m.sender === "user" ? "justify-end" : "justify-start"}`}
                    >
                      {m.sender !== "user" && (
                        <span className="w-8 h-8 rounded-full bg-navy text-gold flex items-center justify-center shrink-0 mt-0.5">
                          <Bot className="w-4 h-4" />
                        </span>
                      )}
                      <div
                        className={`max-w-[80%] px-4 py-3 text-[0.88rem] leading-[1.7] ${
                          m.sender === "user"
                            ? "bg-navy text-white"
                            : "bg-white border border-line text-charcoal"
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{m.content}</p>
                        <p className={`text-[0.65rem] mt-1.5 ${m.sender === "user" ? "text-white/60" : "text-muted"}`}>
                          {m.sender === "user" ? "Visitor" : "Chatbot"} · {formatDateTime(m.created_at)}
                        </p>
                      </div>
                      {m.sender === "user" && (
                        <span className="w-8 h-8 rounded-full bg-gold/20 text-navy flex items-center justify-center shrink-0 mt-0.5">
                          <User className="w-4 h-4" />
                        </span>
                      )}
                    </div>
                  ))
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-10">
              <MessageSquare className="w-10 h-10 text-gold-text mb-4" aria-hidden="true" />
              <p className="font-serif-display text-2xl text-charcoal">Select a conversation</p>
              <p className="mt-2 text-[0.88rem] text-muted max-w-sm">
                Choose any visitor session on the left to read the full message history.
              </p>
            </div>
          )}
        </div>
      </div>

      {confirmDelete && (
        <ConfirmDialog
          title="Delete this conversation?"
          description="This removes the conversation and all of its messages permanently."
          busy={deleting}
          onConfirm={deleteConversation}
          onCancel={() => setConfirmDelete(null)}
        />
      )}
    </div>
  );
}
