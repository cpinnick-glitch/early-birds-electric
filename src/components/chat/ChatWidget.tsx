"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Loader2, MessageCircle, Send, X } from "lucide-react";
import { useScrolledPast } from "@/lib/useScrolledPast";

type Msg = { role: "user" | "assistant"; content: string };

const GREETING: Msg = {
  role: "assistant",
  content: "Hi! I'm the Early Birds Electric assistant. What can I help you with today?",
};

const SUGGESTIONS = ["My breaker keeps tripping", "Do you serve my area?", "I want to book an appointment"];

// Renders [text](link) as links; only site pages, tel: and sms: links are allowed.
function RichText({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\))/g);
  return (
    <>
      {parts.map((p, i) => {
        const m = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (!m) return <Fragment key={i}>{p}</Fragment>;
        const [, label, href] = m;
        if (href.startsWith("/")) {
          return <Link key={i} href={href} className="font-bold text-lime-deep underline">{label}</Link>;
        }
        if (href.startsWith("tel:") || href.startsWith("sms:")) {
          return <a key={i} href={href} className="font-bold text-lime-deep underline">{label}</a>;
        }
        return <Fragment key={i}>{label}</Fragment>;
      })}
    </>
  );
}

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  // Keep the chat button off form pages on phones so it never covers a field.
  const [isPhone, setIsPhone] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const sync = () => setIsPhone(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  const pastHero = useScrolledPast(2800);
  const shownHere = pathname !== "/" || pastHero;
  const onFormPage = isPhone && ["/quote", "/book", "/contact"].includes(pathname ?? "");
  const [messages, setMessages] = useState<Msg[]>([GREETING]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || sending) return;
    const next = [...messages, { role: "user" as const, content }];
    setMessages(next);
    setInput("");
    setSending(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.filter((m) => m !== GREETING) }),
      });
      const json = (await res.json()) as { reply?: string };
      setMessages([...next, { role: "assistant", content: json.reply ?? "Sorry, something went wrong." }]);
    } catch {
      setMessages([...next, { role: "assistant", content: "Sorry, I lost connection. Please call or text [(405) 615-8414](tel:4056158414)." }]);
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      {!open && !(onFormPage) && shownHere && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-20 left-3 lg:bottom-6 lg:left-6 z-[60] flex items-center gap-2 rounded-full border-[3px] border-ink bg-paper p-3 lg:px-4 lg:py-3 text-sm font-bold text-ink shadow-[4px_4px_0_#000] transition hover:-translate-x-px hover:-translate-y-px active:translate-x-1 active:translate-y-1 active:shadow-none"
          aria-label="Open chat"
        >
          <MessageCircle className="w-5 h-5 text-lime-deep" />
          <span className="hidden lg:inline">Questions? Chat</span>
        </button>
      )}

      {open && (
        <div className="fixed inset-x-3 bottom-20 lg:inset-x-auto lg:left-6 lg:bottom-6 z-[70] lg:w-[380px] flex flex-col rounded-[14px] border-[3px] border-ink bg-paper shadow-[6px_6px_0_#000] overflow-hidden max-h-[70vh]">
          <div className="flex items-center justify-between bg-electric-500 px-4 py-3">
            <div>
              <div className="font-black text-black leading-tight">Early Birds Electric</div>
              <div className="text-xs text-black/70">AI assistant · for emergencies call (405) 615-8414</div>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close chat" className="text-black/80 hover:text-black">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                    m.role === "user" ? "bg-electric-500 text-black" : "bg-ink/10 text-ink"
                  }`}
                >
                  <RichText text={m.content} />
                </div>
              </div>
            ))}
            {messages.length === 1 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {SUGGESTIONS.map((s) => (
                  <button key={s} onClick={() => send(s)} className="rounded-full border border-ink/40 px-3 py-1.5 text-xs text-ink/85 hover:border-ink">
                    {s}
                  </button>
                ))}
              </div>
            )}
            {sending && (
              <div className="flex items-center gap-2 text-ink/75 text-sm">
                <Loader2 className="w-4 h-4 animate-spin" /> Typing...
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => { e.preventDefault(); send(input); }}
            className="flex items-center gap-2 border-t border-ink/15 p-3"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={800}
              placeholder="Type your question..."
              className="flex-1 rounded-xl bg-paper border-2 border-ink px-3 py-2.5 text-sm text-ink placeholder:text-ink/65 focus:outline-none focus:border-ink"
            />
            <button type="submit" disabled={!input.trim() || sending} className="rounded-xl bg-electric-500 p-2.5 text-black disabled:opacity-40" aria-label="Send">
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
