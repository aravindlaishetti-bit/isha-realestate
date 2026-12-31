"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  MessageCircle,
  Phone,
  Send,
  X,
  ExternalLink,
} from "lucide-react";
import {
  getInitialBotMessages,
  localChatProvider,
} from "@/lib/chatbot/engine";
import type {
  ChatAction,
  ChatMessage,
  ChatProvider,
  ChatReply,
  ChatState,
} from "@/lib/chatbot/types";
import { BRAND } from "@/lib/constants";
import { cn } from "@/lib/utils";

/** Swap this provider for a server-backed AI provider when available. */
const provider: ChatProvider = localChatProvider;

let messageCounter = 0;
function toMessage(reply: ChatReply, sender: "bot" | "user"): ChatMessage {
  messageCounter += 1;
  return { ...reply, id: `${sender}-${messageCounter}`, sender };
}

function ActionLinks({ actions }: { actions?: ChatAction[] }) {
  if (!actions?.length) return null;
  return (
    <div className="mt-2.5 flex flex-wrap gap-2">
      {actions.map((action) => (
        <a
          key={action.label}
          href={action.href}
          target={action.kind === "whatsapp" ? "_blank" : undefined}
          rel={action.kind === "whatsapp" ? "noopener noreferrer" : undefined}
          aria-label={
            action.kind === "whatsapp"
              ? "Chat with ISHA REALESTATE on WhatsApp (opens in a new tab)"
              : `Call ISHA REALESTATE at ${BRAND.phoneDisplay}`
          }
          className="inline-flex items-center gap-1.5 text-[0.72rem] font-semibold px-3 py-1.5 border border-gold bg-gold-soft text-forest hover:bg-gold hover:text-charcoal transition-colors"
        >
          {action.kind === "call" ? (
            <Phone className="w-3 h-3" aria-hidden="true" />
          ) : (
            <MessageCircle className="w-3 h-3" aria-hidden="true" />
          )}
          {action.label}
          {action.kind === "whatsapp" && (
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          )}
        </a>
      ))}
    </div>
  );
}

export function LiveChatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [state, setState] = useState<ChatState>({ stage: "idle", data: {} });
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const seededRef = useRef(false);
  const sessionIdRef = useRef<string>("");

  useEffect(() => {
    try {
      const key = "isha_chat_session_id";
      let sid = window.sessionStorage.getItem(key);
      if (!sid) {
        sid = crypto.randomUUID();
        window.sessionStorage.setItem(key, sid);
      }
      sessionIdRef.current = sid;
    } catch {
      sessionIdRef.current = crypto.randomUUID();
    }
  }, []);

  // Seed the time-of-day greeting on the client to avoid hydration mismatch.
  useEffect(() => {
    if (seededRef.current) return;
    seededRef.current = true;
    const initial = getInitialBotMessages();
    setMessages(initial.map((m) => toMessage(m, "bot")));
    setSuggestions(initial[initial.length - 1]?.suggestions ?? []);
  }, []);

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        launcherRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const close = () => {
    setOpen(false);
    launcherRef.current?.focus();
  };

  const logExchange = (
    sid: string,
    userText: string,
    botReply: ChatReply,
    visitorLabel?: string
  ) => {
    // Best-effort background logging. Never affects local chatbot responses.
    if (!sid) return;
    void fetch("/api/chatbot/log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId: sid,
        visitorLabel: visitorLabel || undefined,
        messages: [
          { sender: "user", content: userText },
          {
            sender: "bot",
            content: botReply.text,
            suggestions: botReply.suggestions,
          },
        ],
      }),
      keepalive: true,
    }).catch(() => {
      // Silently ignore â€” chatbot works even if Supabase is offline or unconfigured.
    });
  };

  const send = async (raw: string) => {
    const text = raw.trim();
    if (!text) return;
    setMessages((prev) => [...prev, toMessage({ text }, "user")]);
    setInput("");
    const response = await provider.respond(text, state);
    setState(response.state);
    setSuggestions(response.reply.suggestions ?? []);
    setMessages((prev) => [...prev, toMessage(response.reply, "bot")]);
    logExchange(
      sessionIdRef.current,
      text,
      response.reply,
      response.state.data?.name
    );
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void send(input);
  };

  return (
    <>
      {/* Chat window */}
      {open && (
        <section
          id="isha-live-chat"
          role="dialog"
          aria-label="ISHA REALESTATE live assistant"
          className="fixed z-50 right-2 sm:right-6 bottom-[max(4rem,calc(env(safe-area-inset-bottom)+4rem))] w-[calc(100vw-1rem)] max-w-[340px] max-h-[min(62vh,430px)] h-[min(62vh,430px)] flex flex-col bg-white border border-line shadow-[0_20px_60px_rgba(9,43,34,0.22)] overflow-hidden transition-opacity duration-200 motion-reduce:transition-none"
        >
          {/* Header */}
          <div className="bg-forest text-white px-3 py-2.5 flex items-center justify-between gap-2.5 shrink-0 on-dark">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="flex items-center justify-center w-9 h-9 rounded-full bg-white border border-gold/70 overflow-hidden shrink-0">
                <Image
                  src="/images/isha-logo.png"
                  alt="ISHA REALESTATE"
                  width={36}
                  height={36}
                  className="w-full h-full object-contain"
                />
              </span>
              <div className="min-w-0">
                <p className="text-[0.84rem] font-bold tracking-[0.06em] truncate">
                  {BRAND.name}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[0.69rem] text-champagne/85">
                  <span
                    className="inline-block w-2 h-2 rounded-full bg-emerald-400"
                    aria-hidden="true"
                  />
                  Virtual Assistant &middot; Online
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Close chat"
              className="inline-flex items-center justify-center w-8 h-8 text-white/80 hover:text-white hover:bg-white/10 transition-colors shrink-0"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto bg-surface/50 px-3 py-3 space-y-2.5"
            role="log"
            aria-live="polite"
            aria-label="Chat conversation"
          >
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex",
                  message.sender === "user" ? "justify-end" : "justify-start"
                )}
              >
                <div
                  className={cn(
                    "max-w-[88%] px-3 py-2 text-[0.78rem] leading-[1.6]",
                    message.sender === "user"
                      ? "bg-forest text-white"
                      : "bg-white text-charcoal border border-line shadow-[0_2px_8px_rgba(9,43,34,0.05)]"
                  )}
                >
                  <p className="whitespace-pre-wrap">{message.text}</p>
                  {message.sender === "bot" && (
                    <ActionLinks actions={message.actions} />
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Suggestions */}
          {suggestions.length > 0 && (
            <div className="px-2.5 py-2 bg-white border-t border-line flex gap-2 overflow-x-auto no-scrollbar shrink-0">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => void send(suggestion)}
                  className="shrink-0 px-3 py-1.5 text-[0.72rem] font-semibold capitalize text-forest bg-gold-soft border border-gold/50 hover:bg-gold hover:text-charcoal transition-colors"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={onSubmit}
            className="px-3 py-3 bg-white border-t border-line flex items-center gap-2 shrink-0"
          >
            <label htmlFor="chat-input" className="sr-only">
              Type your message to ISHA REALESTATE assistant
            </label>
            <input
              ref={inputRef}
              id="chat-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message to ISHA REALESTATE assistant"
              autoComplete="off"
              className="flex-1 min-w-0 px-3 py-2.5 text-[0.78rem] text-charcoal bg-surface border border-line focus:border-gold outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              aria-label="Send message"
              className="inline-flex items-center justify-center w-11 h-11 bg-gold text-charcoal border border-gold hover:bg-gold-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors shrink-0"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
          <p className="px-3 pb-2 text-[0.62rem] text-center text-muted bg-white">
            Automated assistant &middot; For detailed assistance call {BRAND.phone}
          </p>
        </section>
      )}

      {/* Premium compact chatbot launcher */}
      <div className="fixed z-40 right-4 sm:right-5 bottom-[max(1.5rem,calc(env(safe-area-inset-bottom)+1.25rem))] flex flex-col items-end gap-2">
        {!open && (
          <div className="hidden sm:block bg-white text-forest border border-gold/50 rounded-[2px] px-2.5 py-2 shadow-[0_3px_12px_rgba(9,43,34,0.12)] max-w-[165px]" style={{ animation: "ishaTooltipCycle 10s ease-in-out infinite" }}>
            <p className="text-[0.62rem] font-semibold">Need help finding a property?</p>
            <p className="text-[0.56rem] text-muted mt-0.5">Tap to chat with our team.</p>
          </div>
        )}
        <button
          ref={launcherRef}
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close ISHA REALESTATE chat" : "Open ISHA REALESTATE live chat"}
          aria-expanded={open}
          aria-controls="isha-live-chat"
          className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-full overflow-hidden bg-white border border-gold shadow-[0_4px_16px_rgba(9,43,34,0.22)] hover:scale-105 transition-transform duration-200"
        >
          {open ? (
            <span className="flex items-center justify-center w-full h-full rounded-full bg-forest">
              <X className="w-5 h-5 text-white" aria-hidden="true" />
            </span>
          ) : (
            <Image
              src="/images/chatbot.png"
              alt=""
              width={48}
              height={48}
              className="w-full h-full rounded-full object-cover"
            />
          )}
          {!open && (
            <span className="absolute top-0 right-0 w-3 h-3 rounded-full bg-emerald-400 border-2 border-white" aria-hidden="true" />
          )}
        </button>
      </div>
    </>
  );
}










