"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Check } from "lucide-react";
import { WRAP_UP_ITEMS, type WrapUpTime } from "@/lib/tech/types";

type Saved = { done: string[]; time: WrapUpTime | null; timeReason: string; zeroReason: string; sentAt: number | null };
const EMPTY: Saved = { done: [], time: null, timeReason: "", zeroReason: "", sentAt: null };
const TIMES: { key: WrapUpTime; label: string }[] = [
  { key: "short", label: "Ran short" },
  { key: "on", label: "As planned" },
  { key: "long", label: "Ran long" },
];
const sentFmt = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

/** "Before you leave": progress stays on this phone until it's sent, then it's an office note on the job. */
export function WrapUp({ jobId, total, dirty, plannedHours }: { jobId: number; total: number; dirty: boolean; plannedHours: number }) {
  const [s, setS] = useState<Saved>(EMPTY);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const key = `eb-wrapup-${jobId}`;

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? "null") as Partial<Saved> | null;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved) setS({ ...EMPTY, ...saved });
    } catch {
      /* nothing saved on this phone */
    }
  }, [key]);

  const store = (next: Saved) => {
    setS(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* private browsing: still works until the page closes */
    }
  };
  const update = (patch: Partial<Saved>) => {
    setError("");
    store({ ...s, ...patch, sentAt: null });
  };

  const zero = total <= 0;
  const left = WRAP_UP_ITEMS.filter((i) => !s.done.includes(i.key)).length;

  const send = async () => {
    if (sending) return;
    if (dirty) return setError("Save the invoice first, then send this.");
    if (zero && s.zeroReason.trim().length < 3) return setError("This invoice is $0. Add what's missing, or type why it should be $0.");
    if (!s.time) return setError("Pick how long the job took.");
    if (s.time !== "on" && s.timeReason.trim().length < 3) return setError("Type a quick reason for the time.");
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/tech/wrapup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId, done: s.done, time: s.time, timeReason: s.time === "on" ? "" : s.timeReason, zeroReason: zero ? s.zeroReason : "" }),
      });
      if (res.status === 401) {
        window.location.href = "/tech";
        return;
      }
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "That didn't send. Try again.");
      store({ ...s, sentAt: Date.now() });
    } catch (e) {
      setError((!(e instanceof TypeError) && (e as Error).message) || "That didn't send. Check your signal and try again.");
    } finally {
      setSending(false);
    }
  };

  const input = "mt-2 w-full rounded-xl border-[3px] border-black bg-white p-3 text-lg";
  return (
    <section aria-label="Before you leave" className="mt-10 rounded-2xl border-[3px] border-black bg-white p-4">
      <h2 className="text-2xl font-bold">Before you leave</h2>
      <p className="text-lg text-neutral-700">Check these off, then send it to the office.</p>

      {zero && (
        <div className="mt-4 rounded-xl border-[3px] border-black bg-red-100 p-4">
          <p className="flex gap-3 text-xl font-bold">
            <AlertTriangle className="mt-0.5 h-7 w-7 shrink-0" /> This invoice is $0. Did you forget something?
          </p>
          <label className="mt-3 block text-lg">
            If it should be $0, like warranty work, say why:
            <input value={s.zeroReason} onChange={(e) => update({ zeroReason: e.target.value })} maxLength={300} className={input} />
          </label>
        </div>
      )}

      <ul className="mt-4 grid gap-3">
        {WRAP_UP_ITEMS.map((i) => {
          const on = s.done.includes(i.key);
          return (
            <li key={i.key}>
              <button
                type="button"
                role="checkbox"
                aria-checked={on}
                onClick={() => update({ done: on ? s.done.filter((k) => k !== i.key) : [...s.done, i.key] })}
                className={`flex min-h-16 w-full items-center gap-4 rounded-xl border-[3px] border-black p-3 text-left text-lg font-bold leading-tight ${on ? "bg-lime/40" : "bg-white"}`}
              >
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-[3px] border-black ${on ? "bg-lime" : "bg-white"}`}>
                  {on && <Check className="h-6 w-6" strokeWidth={4} />}
                </span>
                {i.label}
              </button>
            </li>
          );
        })}
      </ul>

      <h3 className="mt-6 text-xl font-bold">How long did it take?</h3>
      {plannedHours > 0 && (
        <p className="text-lg text-neutral-700">
          Flat rates on this job were planned for {Math.round(plannedHours * 100) / 100} hour{plannedHours === 1 ? "" : "s"}.
        </p>
      )}
      <div className="mt-2 grid grid-cols-3 gap-2" role="group" aria-label="How long did it take?">
        {TIMES.map((t) => (
          <button
            key={t.key}
            type="button"
            aria-pressed={s.time === t.key}
            onClick={() => update({ time: t.key })}
            className={`min-h-16 rounded-xl border-[3px] border-black px-1 text-lg font-bold leading-tight ${s.time === t.key ? "bg-lime" : "bg-white"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {(s.time === "long" || s.time === "short") && (
        <label className="mt-3 block text-lg">
          About how much, and why?
          <input value={s.timeReason} onChange={(e) => update({ timeReason: e.target.value })} maxLength={300} placeholder="Example: 1 hour, had to fish the wall" className={input} />
        </label>
      )}

      {error && (
        <p className="mt-4 rounded-xl border-[3px] border-black bg-red-100 p-3 text-lg font-semibold" role="alert">
          {error}
        </p>
      )}
      {s.sentAt ? (
        <p className="mt-4 flex items-center gap-3 rounded-xl border-[3px] border-black bg-lime p-4 text-xl font-bold" role="status">
          <Check className="h-7 w-7 shrink-0" strokeWidth={3} /> Sent to the office {sentFmt.format(new Date(s.sentAt))}.
        </p>
      ) : (
        <>
          {left > 0 && <p className="mt-4 text-lg">{left} not checked yet. The office will see which ones.</p>}
          <button type="button" onClick={() => void send()} disabled={sending} className="mt-3 min-h-16 w-full rounded-2xl border-[3px] border-black bg-lime text-xl font-extrabold disabled:opacity-50">
            {sending ? "Sending…" : "Send to the office"}
          </button>
        </>
      )}
    </section>
  );
}
