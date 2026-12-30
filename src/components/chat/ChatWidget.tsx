"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircle, Send, X } from "lucide-react";
import { usePathname } from "next/navigation";

interface Message {
  role: "user" | "assistant";
  content: string;
}

/**
 * Renders the small markdown subset the assistant is allowed to use:
 * **bold** and [text](/path) links. Everything else stays plain text —
 * raw AI output is never injected as HTML.
 */
function renderRich(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g;
  let last = 0;
  let key = 0;
  for (const match of text.matchAll(pattern)) {
    const idx = match.index ?? 0;
    if (idx > last) parts.push(text.slice(last, idx));
    const token = match[0];
    if (token.startsWith("**")) {
      parts.push(<strong key={key++}>{token.slice(2, -2)}</strong>);
    } else {
      const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(token);
      if (link) {
        const [, label, href] = link;
        const safe = href.startsWith("/") || href.startsWith("https://") || href.startsWith("http://");
        parts.push(
          safe ? (
            <a
              key={key++}
              href={href}
              {...(href.startsWith("/") ? {} : { target: "_blank", rel: "sponsored nofollow noopener" })}
              className="font-medium text-[var(--brand)] underline underline-offset-2"
            >
              {label}
            </a>
          ) : (
            label
          ),
        );
      } else {
        parts.push(token);
      }
    }
    last = idx + token.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

export default function ChatWidget({
  agentName,
  welcome,
  quickPrompts,
}: {
  agentName: string;
  welcome: string;
  quickPrompts: string[];
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing, open]);

  // The shopping assistant is for visitors; keep it out of the admin panel.
  if (pathname?.startsWith("/admin")) return null;

  async function send(text: string) {
    const content = text.trim();
    if (!content || typing) return;
    const next: Message[] = [...messages, { role: "user", content }];
    setMessages(next);
    setInput("");
    setTyping(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      const data = (await res.json().catch(() => null)) as { reply?: string } | null;
      if (!res.ok || !data?.reply) throw new Error("chat failed");
      setMessages([...next, { role: "assistant", content: data.reply }]);
    } catch {
      setMessages([
        ...next,
        {
          role: "assistant",
          content:
            "Sorry, I could not answer just now. Please browse the [reviews](/products) or try again in a minute.",
        },
      ]);
    } finally {
      setTyping(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? `Close ${agentName} chat` : `Open ${agentName} chat`}
        className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-full bg-[var(--brand)] px-4 py-3 font-semibold text-[var(--brand-ink)] shadow-lg transition-transform hover:-translate-y-0.5"
      >
        {open ? <X size={19} aria-hidden /> : <MessageCircle size={19} aria-hidden />}
        <span className="hidden sm:inline">{open ? "Close" : "Ask for advice"}</span>
      </button>

      {open ? (
        <section
          role="dialog"
          aria-modal="false"
          aria-label={`${agentName} chat assistant`}
          className="rise fixed bottom-24 right-4 z-50 flex h-[min(34rem,calc(100dvh-8rem))] w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--card)] shadow-2xl sm:right-5"
        >
          <header className="border-b border-[var(--line)] px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-semibold">{agentName}</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className="rounded-lg p-1.5 hover:bg-[var(--paper)]"
              >
                <X size={18} aria-hidden />
              </button>
            </div>
            <p className="muted mt-0.5 text-xs">
              AI assistant — promoted links are marked. Chats are not stored in this version.
            </p>
          </header>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
            <div className="max-w-[88%] rounded-2xl rounded-bl-md bg-[var(--paper)] px-3.5 py-2.5 text-sm leading-relaxed">
              {renderRich(welcome)}
            </div>
            {messages.map((m, i) => (
              <div
                key={i}
                className={
                  m.role === "user"
                    ? "ml-auto max-w-[88%] rounded-2xl rounded-br-md bg-[var(--brand)] px-3.5 py-2.5 text-sm leading-relaxed text-[var(--brand-ink)]"
                    : "max-w-[88%] rounded-2xl rounded-bl-md bg-[var(--paper)] px-3.5 py-2.5 text-sm leading-relaxed"
                }
              >
                {m.role === "assistant" ? renderRich(m.content) : m.content}
              </div>
            ))}
            {typing ? (
              <p className="muted flex items-center gap-1.5 text-sm" role="status">
                <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-[var(--brand)]" />
                {agentName} is typing…
              </p>
            ) : null}
            {messages.length === 0 && quickPrompts.length > 0 ? (
              <div className="flex flex-wrap gap-2 pt-1">
                {quickPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => send(prompt)}
                    className="rounded-full border border-[var(--line)] px-3 py-1.5 text-left text-xs font-medium hover:border-[var(--brand)] hover:text-[var(--brand)]"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <form
            className="flex items-center gap-2 border-t border-[var(--line)] p-3"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <label htmlFor="chat-input" className="sr-only">
              Message {agentName}
            </label>
            <input
              id="chat-input"
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="What are you shopping for?"
              maxLength={1000}
              className="input flex-1"
            />
            <button
              type="submit"
              disabled={typing || !input.trim()}
              aria-label="Send message"
              className="btn px-3.5 py-2.5 disabled:opacity-50"
            >
              <Send size={17} aria-hidden />
            </button>
          </form>
        </section>
      ) : null}
    </>
  );
}
